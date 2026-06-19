import { describe, expect, it } from "vitest";
import { parseRedditUrl } from "./reddit-url";

describe("parseRedditUrl", () => {
  it("detects subreddit/community URLs", () => {
    expect(parseRedditUrl("https://www.reddit.com/r/MachineLearning/")).toEqual({
      ok: true,
      target: {
        type: "community",
        url: "https://www.reddit.com/r/MachineLearning/",
        subreddit: "MachineLearning"
      }
    });
  });

  it("detects post URLs", () => {
    expect(
      parseRedditUrl("https://www.reddit.com/r/startups/comments/abc123/post_title/")
    ).toEqual({
      ok: true,
      target: {
        type: "post",
        url: "https://www.reddit.com/r/startups/comments/abc123/post_title/",
        subreddit: "startups",
        postId: "abc123",
        commentId: undefined
      }
    });
  });

  it("detects comment URLs", () => {
    expect(
      parseRedditUrl(
        "https://old.reddit.com/r/science/comments/abc123/post_title/def456/"
      )
    ).toEqual({
      ok: true,
      target: {
        type: "comment",
        url: "https://old.reddit.com/r/science/comments/abc123/post_title/def456/",
        subreddit: "science",
        postId: "abc123",
        commentId: "def456"
      }
    });
  });

  it("detects short redd.it post URLs", () => {
    expect(parseRedditUrl("https://redd.it/abc123")).toEqual({
      ok: true,
      target: {
        type: "post",
        url: "https://redd.it/abc123",
        subreddit: "unknown",
        postId: "abc123"
      }
    });
  });

  it("adds https when protocol is omitted", () => {
    expect(parseRedditUrl("reddit.com/r/typescript")).toEqual({
      ok: true,
      target: {
        type: "community",
        url: "https://reddit.com/r/typescript",
        subreddit: "typescript"
      }
    });
  });

  it("rejects non-Reddit URLs", () => {
    expect(parseRedditUrl("https://example.com/r/test")).toEqual({
      ok: false,
      error: "Use a valid Reddit URL."
    });
  });

  it("rejects empty input", () => {
    expect(parseRedditUrl(" ")).toEqual({
      ok: false,
      error: "Paste a Reddit comment, post, or community link."
    });
  });
});
