import type { Evaluator } from "./evaluator";
import { schemaVersion, promptVersion, type EvaluatorInput } from "./schema";
import { calculateTrustScore, verdictForTrustScore } from "./trust-score";

export const mockEvaluator: Evaluator = {
  async evaluate(input: EvaluatorInput) {
    const body = [
      input.comment?.body,
      input.post?.title,
      input.post?.body,
      input.context.threadSummary
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const hasAdvice = /\b(should|must|avoid|never|always|recommend)\b/.test(body);
    const hasEvidenceSignal = /\b(study|source|data|paper|official|docs)\b/.test(
      body
    );
    const hasAbsolutism = /\b(always|never|guaranteed|everyone|no one)\b/.test(
      body
    );

    const penalties = hasAbsolutism
      ? [
          {
            type: "unsupported_absolute_claim",
            value: 8,
            explanation: "Absolute language lowers trust without strong evidence."
          }
        ]
      : [];

    const baseScores = {
      accuracy: hasEvidenceSignal ? 76 : 64,
      reasoning: hasAbsolutism ? 58 : 74,
      relevance: 82,
      completeness: input.target.type === "comment" ? 68 : 72,
      contextAwareness: input.context.parentComment ? 78 : 66,
      evidenceQuality: hasEvidenceSignal ? 72 : 50,
      biasIntensity: hasAbsolutism ? 44 : 28,
      adviceQuality: hasAdvice ? (hasAbsolutism ? 46 : 70) : null
    };
    const trust = calculateTrustScore({
      ...baseScores,
      penalties: penalties.map((penalty) => penalty.value)
    });

    return {
      schemaVersion,
      promptVersion,
      model: "mock-evaluator",
      targetType: input.target.type,
      scores: {
        ...baseScores,
        trust
      },
      penalties,
      nonApplicableDimensions: hasAdvice ? [] : ["adviceQuality"],
      confidence: 0.72,
      verdict: verdictForTrustScore(trust),
      riskLevel: trust < 45 ? "high" : trust < 70 ? "medium" : "low",
      claims: [
        {
          claimId: "claim_1",
          text: summarizeClaim(input),
          type: hasAdvice ? "recommendation" : "factual",
          checkability: "partially_checkable",
          importance: "medium",
          stance: hasAbsolutism ? "asserted" : "qualified",
          confidence: 0.68,
          verificationStatus: hasEvidenceSignal ? "partially_supported" : "unverified",
          evidenceIds: []
        }
      ],
      deflection: {
        detected: false,
        type: null,
        severity: "none",
        explanation: "No clear deflection detected in mock evaluation."
      },
      bias: {
        biasIntensity: baseScores.biasIntensity,
        types: hasAbsolutism ? ["confirmation_bias"] : ["none_detected"],
        direction: "unclear",
        explanation: hasAbsolutism
          ? "Broad certainty suggests possible overgeneralization."
          : "No strong bias signal detected in mock evaluation."
      },
      fallacies: hasAbsolutism
        ? [
            {
              type: "hasty_generalization",
              severity: "medium",
              explanation: "Broad wording makes the claim stronger than evidence shown."
            }
          ]
        : [],
      advice: {
        present: hasAdvice,
        quality: baseScores.adviceQuality,
        safetyRisk: hasAdvice && hasAbsolutism ? "medium" : "low",
        explanation: hasAdvice
          ? "Advice is present; check scope, risk, and missing caveats."
          : "No direct advice detected."
      },
      evidenceAssessment: {
        bestSourceQuality: hasEvidenceSignal ? 70 : null,
        sourceCount: hasEvidenceSignal ? 1 : 0,
        overallSupport: hasEvidenceSignal ? "partially_supported" : "unverified",
        explanation: hasEvidenceSignal
          ? "Text contains a source/evidence signal, but mock mode does not verify it externally."
          : "No direct source signal found."
      },
      strengths: ["Clear enough for a first-pass reasoning scan."],
      weaknesses: hasEvidenceSignal
        ? ["External evidence is not verified in mock mode."]
        : ["Needs stronger evidence before a reader should rely on it."],
      learningNotes: [
        {
          principle: "Claim first",
          note: "Separate what is being claimed from whether it is well supported."
        },
        {
          principle: "Uncertainty",
          note: "Treat confident language without evidence as a reason to slow down."
        }
      ],
      reviewQuestions: [
        "What evidence would confirm the main claim?",
        "What context would make this advice safer or more limited?"
      ],
      explanation:
        "Mock evaluation estimates trust from wording, context, evidence signals, and risky certainty. It is for development only.",
      needsHumanReview: hasAdvice && hasAbsolutism
    };
  }
};

function summarizeClaim(input: EvaluatorInput) {
  const text =
    input.comment?.body ??
    input.post?.title ??
    input.context.threadSummary ??
    "The discussion contains a claim that needs review.";

  return text.length > 140 ? `${text.slice(0, 137)}...` : text;
}
