import { describe, expect, it } from "vitest";
import { calculateTrustScore, verdictForTrustScore } from "./trust-score";

describe("calculateTrustScore", () => {
  it("uses neutral values for non-applicable dimensions", () => {
    expect(
      calculateTrustScore({
        accuracy: null,
        reasoning: 80,
        relevance: 80,
        completeness: 70,
        contextAwareness: 70,
        evidenceQuality: null,
        biasIntensity: 20,
        adviceQuality: null
      })
    ).toBe(69);
  });

  it("subtracts penalties and clamps to zero", () => {
    expect(
      calculateTrustScore({
        accuracy: 10,
        reasoning: 10,
        relevance: 10,
        completeness: 10,
        contextAwareness: 10,
        evidenceQuality: 10,
        biasIntensity: 90,
        adviceQuality: 10,
        penalties: [40, 40]
      })
    ).toBe(0);
  });
});

describe("verdictForTrustScore", () => {
  it("maps score bands to verdicts", () => {
    expect(verdictForTrustScore(90)).toBe("highly_trustworthy");
    expect(verdictForTrustScore(72)).toBe("mostly_trustworthy");
    expect(verdictForTrustScore(60)).toBe("mixed_or_uncertain");
    expect(verdictForTrustScore(44)).toBe("low_trust");
    expect(verdictForTrustScore(20)).toBe("very_low_trust");
  });
});
