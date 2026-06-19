import { describe, expect, it } from "vitest";
import { analyzeRedditUrl } from "./analyze";

const commentsResponse = [
  {
    data: {
      children: [
        {
          kind: "t3",
          data: {
            id: "abc123",
            subreddit: "startups",
            title: "Validate this startup idea",
            selftext: "What should we do first?",
            permalink: "/r/startups/comments/abc123/validate_this_startup_idea/",
            score: 42,
            created_utc: 1_700_000_000,
            num_comments: 1,
            over_18: false
          }
        }
      ]
    }
  },
  {
    data: {
      children: [
        {
          kind: "t1",
          data: {
            id: "def456",
            parent_id: "t3_abc123",
            body:
              "You should talk to users first and check whether they already pay for workarounds.",
            score: 12,
            created_utc: 1_700_000_100,
            controversiality: 0,
            replies: ""
          }
        }
      ]
    }
  }
];

describe("analyzeRedditUrl", () => {
  it("fetches, evaluates, and builds a report", async () => {
    const report = await analyzeRedditUrl(
      "https://www.reddit.com/r/startups/comments/abc123/title/def456/",
      {
        fetchImpl: async () =>
          new Response(JSON.stringify(commentsResponse), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          })
      }
    );

    expect(report.id).toMatch(/^scan-/);
    expect(report.type).toBe("comment");
    expect(report.items).toHaveLength(1);
    expect(report.metadata.model).toBe("mock-evaluator");
  });
});
