import type { SampleReport } from "./report-types";

export const sampleReports: SampleReport[] = [
  {
    id: "sample-comment",
    type: "comment",
    title: "Comment scan: AI study claim in r/MachineLearning",
    sourceUrl:
      "https://www.reddit.com/r/MachineLearning/comments/sample/post_title/comment_sample/",
    subreddit: "MachineLearning",
    generatedAt: "2026-06-19T00:00:00.000Z",
    summary: {
      score: 72,
      verdict: "mostly_trustworthy",
      riskLevel: "medium",
      confidence: 0.78,
      sampleSize: "1 comment with parent/post context",
      headline: "Mostly useful, but one broad claim needs source context.",
      explanation:
        "The comment gives practical context and avoids extreme certainty, but it cites a benchmark result without enough detail to verify method, dataset, or recency."
    },
    metrics: [
      { label: "Claims", value: "3", tone: "neutral" },
      { label: "Evidence gaps", value: "1", tone: "warning" },
      { label: "Advice risk", value: "Low", tone: "good" },
      { label: "Context fit", value: "Strong", tone: "good" }
    ],
    topClaims: [
      {
        id: "claim-1",
        text: "The benchmark result improved after the model used retrieval.",
        type: "factual",
        status: "unverified"
      },
      {
        id: "claim-2",
        text: "The parent comment is comparing search-augmented systems, not base models.",
        type: "context",
        status: "supported"
      }
    ],
    learningNotes: [
      "Benchmark claims need method, dataset, date, and baseline before they become strong evidence.",
      "The comment earns trust for matching parent context and using caveats."
    ],
    reviewQuestions: [
      "Which benchmark is being referenced?",
      "Was retrieval used in both systems being compared?",
      "Is the claim about accuracy, latency, cost, or user usefulness?"
    ],
    items: [
      {
        id: "comment-sample",
        label: "Target comment",
        body:
          "RAG probably explains the jump here. The base model is not suddenly better at the domain; it is getting fresher context from the retrieval layer.",
        score: 72,
        verdict: "mostly_trustworthy",
        riskLevel: "medium",
        claims: [
          {
            id: "claim-1",
            text: "Retrieval likely explains the performance jump.",
            type: "causal",
            status: "partially_supported"
          }
        ],
        reasoning: [
          "Separates base model ability from retrieval context.",
          "Uses probabilistic language instead of absolute certainty.",
          "Needs source details before causal claim becomes strong."
        ],
        evidenceGaps: [
          "No benchmark link, dataset name, or evaluation method provided."
        ],
        reviewQuestions: [
          "What evidence separates retrieval effect from prompt or model changes?"
        ]
      }
    ],
    metadata: {
      schemaVersion: "sample-1.0",
      promptVersion: "sample-prompt-1",
      model: "mock-evaluator"
    }
  },
  {
    id: "sample-post",
    type: "post",
    title: "Post scan: Startup advice thread",
    sourceUrl: "https://www.reddit.com/r/startups/comments/sample/post_title/",
    subreddit: "startups",
    generatedAt: "2026-06-19T00:00:00.000Z",
    summary: {
      score: 61,
      verdict: "mixed_or_uncertain",
      riskLevel: "medium",
      confidence: 0.71,
      sampleSize: "24 sampled comments",
      headline: "Useful discussion, uneven evidence, several risky shortcuts.",
      explanation:
        "The thread contains strong experiential advice, but several high-confidence comments generalize from anecdotes and skip legal or financial caveats."
    },
    metrics: [
      { label: "Comments sampled", value: "24", tone: "neutral" },
      { label: "High trust", value: "7", tone: "good" },
      { label: "Low trust", value: "5", tone: "warning" },
      { label: "Risky advice", value: "3", tone: "risk" }
    ],
    topClaims: [
      {
        id: "claim-1",
        text: "Founders should avoid written agreements until revenue exists.",
        type: "recommendation",
        status: "contradicted"
      },
      {
        id: "claim-2",
        text: "Customer interviews reduce risk before building product.",
        type: "causal",
        status: "supported"
      }
    ],
    learningNotes: [
      "Anecdotes can be useful, but they do not automatically become general startup rules.",
      "Legal and equity advice should be treated as high-risk unless carefully qualified."
    ],
    reviewQuestions: [
      "Which advice depends on jurisdiction, company stage, or investor context?",
      "Which comments explain tradeoffs instead of giving universal rules?"
    ],
    items: [
      {
        id: "comment-good",
        label: "High-trust comment",
        body:
          "Talk to ten potential users before writing code. If they already hacked together spreadsheets or paid for workarounds, you have stronger signal.",
        score: 86,
        verdict: "highly_trustworthy",
        riskLevel: "low",
        claims: [
          {
            id: "claim-good-1",
            text: "Existing workarounds can signal stronger demand.",
            type: "causal",
            status: "supported"
          }
        ],
        reasoning: [
          "Specific, practical, and scoped.",
          "Connects behavior to demand signal without overclaiming."
        ],
        evidenceGaps: ["Could cite customer discovery frameworks."],
        reviewQuestions: ["What user behavior shows urgency rather than interest?"]
      },
      {
        id: "comment-risk",
        label: "Risky advice",
        body:
          "Do not bother with founder agreements until you have revenue. It just slows everyone down.",
        score: 34,
        verdict: "very_low_trust",
        riskLevel: "high",
        claims: [
          {
            id: "claim-risk-1",
            text: "Founder agreements should wait until revenue exists.",
            type: "recommendation",
            status: "contradicted"
          }
        ],
        reasoning: [
          "Broad rule ignores legal, equity, and relationship risk.",
          "No caveats for jurisdiction or company structure."
        ],
        evidenceGaps: ["No source or professional caveat for legal advice."],
        reviewQuestions: ["What could go wrong if ownership is unclear early?"]
      }
    ],
    metadata: {
      schemaVersion: "sample-1.0",
      promptVersion: "sample-prompt-1",
      model: "mock-evaluator"
    }
  },
  {
    id: "sample-community",
    type: "community",
    title: "Community snapshot: r/technology",
    sourceUrl: "https://www.reddit.com/r/technology/",
    subreddit: "technology",
    generatedAt: "2026-06-19T00:00:00.000Z",
    summary: {
      score: 58,
      verdict: "mixed_or_uncertain",
      riskLevel: "medium",
      confidence: 0.66,
      sampleSize: "10 recent posts, 100 sampled comments",
      headline: "High engagement, mixed evidence culture.",
      explanation:
        "The sample shows active correction and useful source-sharing, but also frequent headline-only reactions and broad claims without reading linked material."
    },
    metrics: [
      { label: "Posts sampled", value: "10", tone: "neutral" },
      { label: "Comments sampled", value: "100", tone: "neutral" },
      { label: "Evidence culture", value: "Mixed", tone: "warning" },
      { label: "Advice risk", value: "Low", tone: "good" }
    ],
    topClaims: [
      {
        id: "claim-1",
        text: "Several comments infer article details from headlines only.",
        type: "pattern",
        status: "supported"
      },
      {
        id: "claim-2",
        text: "Corrections often appear in high-depth replies.",
        type: "pattern",
        status: "partially_supported"
      }
    ],
    learningNotes: [
      "Community snapshots are samples, not final judgments about an entire subreddit.",
      "Healthy communities often include visible correction, not perfect first comments."
    ],
    reviewQuestions: [
      "Do high-scoring comments cite the linked source or react to the headline?",
      "Are corrections visible enough for casual readers to see?"
    ],
    items: [
      {
        id: "pattern-headline",
        label: "Recurring pattern",
        body:
          "Many top-level comments react to the headline before discussing details from the article.",
        score: 48,
        verdict: "low_trust",
        riskLevel: "medium",
        claims: [
          {
            id: "pattern-1",
            text: "Headline-only reactions lower discussion quality.",
            type: "pattern",
            status: "supported"
          }
        ],
        reasoning: [
          "Pattern appears across multiple sampled posts.",
          "Later replies often add missing details."
        ],
        evidenceGaps: ["Sample is recent and limited."],
        reviewQuestions: ["Which comments quote or summarize the linked article?"]
      }
    ],
    metadata: {
      schemaVersion: "sample-1.0",
      promptVersion: "sample-prompt-1",
      model: "mock-evaluator"
    }
  }
];

export function getSampleReport(id: string) {
  return sampleReports.find((report) => report.id === id);
}
