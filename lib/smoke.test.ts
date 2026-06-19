import { describe, expect, it } from "vitest";

describe("project skeleton", () => {
  it("has a working test runner", () => {
    expect("Info Trust Engine").toContain("Trust");
  });
});
