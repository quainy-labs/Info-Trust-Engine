import type { EvaluatorOutput } from "../evaluator";
import type {
  FetchedRedditTarget,
  NormalizedRedditComment,
  NormalizedRedditPost
} from "../reddit";
import type { Claim, SampleReport, RiskLevel } from "../report-types";

export function buildReportFromEvaluations(
  fetched: FetchedRedditTarget,
  evaluations: Array<{
    subject: NormalizedRedditComment | NormalizedRedditPost;
    output: EvaluatorOutput;
  }>
): SampleReport {
  const primary = evaluations[0]?.output;
  const score = averageScore(evaluations.map((item) => item.output.scores.trust));
  const riskLevel = highestRisk(evaluations.map((item) => item.output.riskLevel));

  return {
    id: `scan-${crypto.randomUUID()}`,
    type: fetched.target.type,
    title: titleForFetchedTarget(fetched),
    sourceUrl: fetched.target.url,
    subreddit: fetched.target.subreddit,
    generatedAt: new Date().toISOString(),
    summary: {
      score,
      verdict: verdictForScore(score),
      riskLevel,
      confidence: averageConfidence(evaluations.map((item) => item.output.confidence)),
      sampleSize: fetched.sample.limitDescription,
      headline: headlineForTarget(fetched, score),
      explanation:
        primary?.explanation ??
        "Analysis completed with limited sampled context. Treat this as a first-pass reasoning aid."
    },
    metrics: [
      {
        label: "Posts",
        value: String(fetched.sample.posts),
        tone: "neutral"
      },
      {
        label: "Comments",
        value: String(fetched.sample.comments),
        tone: "neutral"
      },
      {
        label: "Evaluated",
        value: String(evaluations.length),
        tone: "good"
      },
      {
        label: "Risk",
        value: riskLabel(riskLevel),
        tone: riskLevel === "low" ? "good" : riskLevel === "medium" ? "warning" : "risk"
      }
    ],
    topClaims: evaluations.flatMap((item) => toReportClaims(item.output)).slice(0, 6),
    learningNotes: uniqueStrings(
      evaluations.flatMap((item) =>
        item.output.learningNotes.map((note) => `${note.principle}: ${note.note}`)
      )
    ).slice(0, 5),
    reviewQuestions: uniqueStrings(
      evaluations.flatMap((item) => item.output.reviewQuestions)
    ).slice(0, 5),
    items: evaluations.map(({ subject, output }, index) => ({
      id: subject.id,
      label: labelForSubject(fetched, subject, index),
      body: isComment(subject) ? subject.body : subject.title,
      score: output.scores.trust,
      verdict: output.verdict,
      riskLevel: output.riskLevel,
      claims: toReportClaims(output),
      reasoning: [output.explanation, ...output.strengths].slice(0, 4),
      evidenceGaps: output.weaknesses,
      reviewQuestions: output.reviewQuestions
    })),
    metadata: {
      schemaVersion: primary?.schemaVersion ?? "1.0",
      promptVersion: primary?.promptVersion ?? "ite-evaluator-1",
      model: primary?.model ?? "mock-evaluator"
    }
  };
}

function titleForFetchedTarget(fetched: FetchedRedditTarget) {
  const post = fetched.posts[0];
  if (fetched.target.type === "community") {
    return `Community snapshot: r/${fetched.target.subreddit}`;
  }
  if (fetched.target.type === "comment") {
    return `Comment scan: ${post?.title ?? fetched.target.postId}`;
  }
  return `Post scan: ${post?.title ?? fetched.target.postId}`;
}

function headlineForTarget(fetched: FetchedRedditTarget, score: number) {
  if (fetched.target.type === "community") {
    return `Sampled community quality scored ${score}/100.`;
  }
  if (fetched.target.type === "comment") {
    return `Target comment scored ${score}/100 for trust and reasoning quality.`;
  }
  return `Sampled discussion scored ${score}/100 for information quality.`;
}

function labelForSubject(
  fetched: FetchedRedditTarget,
  subject: NormalizedRedditComment | NormalizedRedditPost,
  index: number
) {
  if (isComment(subject)) {
    if (subject.id === fetched.target.commentId) {
      return "Target comment";
    }
    return `Sampled comment ${index + 1}`;
  }
  return `Sampled post ${index + 1}`;
}

function isComment(
  subject: NormalizedRedditComment | NormalizedRedditPost
): subject is NormalizedRedditComment {
  return "depth" in subject;
}

function toReportClaims(output: EvaluatorOutput): Claim[] {
  return output.claims.map((claim) => ({
    id: claim.claimId,
    text: claim.text,
    type: claim.type,
    status:
      claim.verificationStatus === "not_checkable"
        ? "unverified"
        : claim.verificationStatus
  }));
}

function averageScore(scores: number[]) {
  if (!scores.length) {
    return 0;
  }
  return Math.round(scores.reduce((total, score) => total + score, 0) / scores.length);
}

function averageConfidence(scores: number[]) {
  if (!scores.length) {
    return 0;
  }
  return Number(
    (scores.reduce((total, score) => total + score, 0) / scores.length).toFixed(2)
  );
}

function verdictForScore(score: number) {
  if (score >= 85) return "highly_trustworthy";
  if (score >= 70) return "mostly_trustworthy";
  if (score >= 55) return "mixed_or_uncertain";
  if (score >= 40) return "low_trust";
  return "very_low_trust";
}

function highestRisk(risks: RiskLevel[]): RiskLevel {
  const order: RiskLevel[] = ["low", "medium", "high", "critical"];
  return risks.reduce<RiskLevel>((highest, risk) => {
    return order.indexOf(risk) > order.indexOf(highest) ? risk : highest;
  }, "low");
}

function riskLabel(risk: RiskLevel) {
  return `${risk[0]?.toUpperCase() ?? ""}${risk.slice(1)}`;
}

function uniqueStrings(values: string[]) {
  return [...new Set(values)];
}
