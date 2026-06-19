import type { EvaluatorScores } from "./schema";

const NEUTRAL_SCORE = 60;

export type TrustScoreInput = Omit<EvaluatorScores, "trust"> & {
  penalties?: number[];
};

export function calculateTrustScore(input: TrustScoreInput): number {
  const raw =
    0.25 * neutralize(input.accuracy) +
    0.2 * input.reasoning +
    0.15 * neutralize(input.evidenceQuality) +
    0.15 * input.relevance +
    0.1 * input.completeness +
    0.1 * input.contextAwareness +
    0.05 * neutralize(input.adviceQuality) -
    sumPenalties(input.penalties ?? []);

  return clampScore(Math.round(raw));
}

export function verdictForTrustScore(score: number) {
  if (score >= 85) return "highly_trustworthy";
  if (score >= 70) return "mostly_trustworthy";
  if (score >= 55) return "mixed_or_uncertain";
  if (score >= 40) return "low_trust";
  return "very_low_trust";
}

function neutralize(score: number | null) {
  return score ?? NEUTRAL_SCORE;
}

function sumPenalties(penalties: number[]) {
  return penalties.reduce((total, penalty) => total + penalty, 0);
}

function clampScore(score: number) {
  return Math.min(100, Math.max(0, score));
}
