import { describe, expect, it } from "vitest";
import { sampleReports, getSampleReport } from "./sample-reports";

describe("sampleReports", () => {
  it("contains one report for each target type", () => {
    expect(sampleReports.map((report) => report.type).sort()).toEqual([
      "comment",
      "community",
      "post"
    ]);
  });

  it("can find reports by id", () => {
    expect(getSampleReport("sample-comment")?.type).toBe("comment");
    expect(getSampleReport("missing")).toBeUndefined();
  });

  it("keeps report scores in range", () => {
    for (const report of sampleReports) {
      expect(report.summary.score).toBeGreaterThanOrEqual(0);
      expect(report.summary.score).toBeLessThanOrEqual(100);
    }
  });
});
