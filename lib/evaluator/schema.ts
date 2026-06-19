import { z } from "zod";

export const schemaVersion = "1.0";
export const promptVersion = "ite-evaluator-1";

export const targetTypeSchema = z.enum(["comment", "post", "community"]);
export const verdictSchema = z.enum([
  "highly_trustworthy",
  "mostly_trustworthy",
  "mixed_or_uncertain",
  "low_trust",
  "very_low_trust"
]);
export const riskLevelSchema = z.enum(["low", "medium", "high", "critical"]);

export const evaluatorInputSchema = z.object({
  schemaVersion: z.string(),
  task: z.literal("evaluate_reddit_target"),
  target: z.object({
    type: targetTypeSchema,
    url: z.string().url(),
    subreddit: z.string(),
    postId: z.string().optional(),
    commentId: z.string().optional()
  }),
  post: z
    .object({
      id: z.string(),
      title: z.string(),
      body: z.string()
    })
    .optional(),
  comment: z
    .object({
      id: z.string(),
      body: z.string(),
      depth: z.number().int().min(0),
      score: z.number().int().optional()
    })
    .optional(),
  context: z.object({
    parentComment: z.string().optional(),
    ancestorSummary: z.string().optional(),
    siblingSummary: z.string().optional(),
    threadSummary: z.string().optional()
  }),
  options: z.object({
    verifyClaims: z.boolean(),
    highStakesDomain: z.boolean(),
    language: z.string()
  })
});

export const scoreSchema = z.number().min(0).max(100).nullable();

export const evaluatorScoresSchema = z.object({
  accuracy: scoreSchema,
  reasoning: z.number().min(0).max(100),
  relevance: z.number().min(0).max(100),
  completeness: z.number().min(0).max(100),
  contextAwareness: z.number().min(0).max(100),
  evidenceQuality: scoreSchema,
  biasIntensity: z.number().min(0).max(100),
  adviceQuality: scoreSchema,
  trust: z.number().min(0).max(100)
});

export const claimSchema = z.object({
  claimId: z.string(),
  text: z.string(),
  type: z.enum([
    "factual",
    "causal",
    "statistical",
    "prediction",
    "recommendation",
    "personal_experience",
    "value_judgment",
    "definition",
    "pattern",
    "context"
  ]),
  checkability: z.enum(["checkable", "partially_checkable", "not_checkable"]),
  importance: z.enum(["low", "medium", "high"]),
  stance: z.enum(["asserted", "qualified", "questioned"]),
  confidence: z.number().min(0).max(1),
  verificationStatus: z.enum([
    "supported",
    "partially_supported",
    "contradicted",
    "unverified",
    "not_checkable"
  ]),
  evidenceIds: z.array(z.string())
});

export const evaluatorOutputSchema = z.object({
  schemaVersion: z.string(),
  promptVersion: z.string(),
  model: z.string(),
  targetType: targetTypeSchema,
  scores: evaluatorScoresSchema,
  penalties: z
    .array(
      z.object({
        type: z.string(),
        value: z.number().min(0).max(40),
        explanation: z.string()
      })
    )
    .default([]),
  nonApplicableDimensions: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  verdict: verdictSchema,
  riskLevel: riskLevelSchema,
  claims: z.array(claimSchema),
  deflection: z.object({
    detected: z.boolean(),
    type: z.string().nullable(),
    severity: z.enum(["none", "low", "medium", "high"]),
    explanation: z.string()
  }),
  bias: z.object({
    biasIntensity: z.number().min(0).max(100),
    types: z.array(z.string()),
    direction: z.string(),
    explanation: z.string()
  }),
  fallacies: z.array(
    z.object({
      type: z.string(),
      severity: z.enum(["low", "medium", "high"]),
      explanation: z.string()
    })
  ),
  advice: z.object({
    present: z.boolean(),
    quality: z.number().min(0).max(100).nullable(),
    safetyRisk: riskLevelSchema,
    explanation: z.string()
  }),
  evidenceAssessment: z.object({
    bestSourceQuality: z.number().min(0).max(100).nullable(),
    sourceCount: z.number().int().min(0),
    overallSupport: z.enum([
      "supported",
      "partially_supported",
      "contradicted",
      "unverified",
      "not_applicable"
    ]),
    explanation: z.string()
  }),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  learningNotes: z.array(
    z.object({
      principle: z.string(),
      note: z.string()
    })
  ),
  reviewQuestions: z.array(z.string()),
  explanation: z.string(),
  needsHumanReview: z.boolean()
});

export type EvaluatorInput = z.infer<typeof evaluatorInputSchema>;
export type EvaluatorOutput = z.infer<typeof evaluatorOutputSchema>;
export type EvaluatorScores = z.infer<typeof evaluatorScoresSchema>;
