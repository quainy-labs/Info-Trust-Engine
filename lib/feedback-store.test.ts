import { describe, expect, it } from "vitest";
import { getMetricsSummary, trackEvent } from "./feedback-store";

describe("feedback-store", () => {
  it("tracks events and summarizes counts", () => {
    trackEvent({
      eventType: "feedback_submitted",
      targetId: "test-target",
      value: "useful",
      metadata: {}
    });

    const summary = getMetricsSummary();
    expect(summary.totalEvents).toBeGreaterThan(0);
    expect(summary.counts.feedback_submitted).toBeGreaterThan(0);
    expect(summary.usefulCount).toBeGreaterThan(0);
  });
});
