import { describe, expect, it } from "vitest";
import { mockEvaluator, schemaVersion } from "../evaluator";
import type { FetchedRedditTarget } from "../reddit";
import { buildReportFromEvaluations } from "./report-builder";

const fetched: FetchedRedditTarget = {
  target: {
    type: "comment",
    url: "https://www.reddit.com/r/startups/comments/abc/title/def/",
    subreddit: "startups",
    postId: "abc",
    commentId: "def"
  },
  posts: [
    {
      id: "abc",
      subreddit: "startups",
      title: "Validate startup idea",
      body: "How do we validate this?",
      url: "https://www.reddit.com/r/startups/comments/abc/title/",
      score: 12,
      createdUtc: "2026-01-01T00:00:00.000Z",
      metadata: {}
    }
  ],
  comments: [
    {
      id: "def",
      postId: "abc",
      parentId: "abc",
      ancestorIds: ["t3_abc"],
      depth: 0,
      body: "You should talk to users before building.",
      score: 4,
      createdUtc: "2026-01-01T00:00:00.000Z",
      isDeleted: false,
      isRemoved: false,
      language: "en",
      metadata: {}
    }
  ],
  targetComment: undefined,
  sample: {
    posts: 1,
    comments: 1,
    limitDescription: "up to 1 comments"
  }
};

describe("buildReportFromEvaluations", () => {
  it("builds shareable report shape from evaluator outputs", async () => {
    const output = await mockEvaluator.evaluate({
      schemaVersion,
      task: "evaluate_reddit_target",
      target: fetched.target,
      post: {
        id: "abc",
        title: "Validate startup idea",
        body: "How do we validate this?"
      },
      comment: {
        id: "def",
        body: "You should talk to users before building.",
        depth: 0
      },
      context: {},
      options: {
        verifyClaims: false,
        highStakesDomain: false,
        language: "en"
      }
    });

    const report = buildReportFromEvaluations(fetched, [
      { subject: fetched.comments[0]!, output }
    ]);

    expect(report.id).toMatch(/^scan-/);
    expect(report.type).toBe("comment");
    expect(report.items).toHaveLength(1);
    expect(report.topClaims.length).toBeGreaterThan(0);
  });
});
