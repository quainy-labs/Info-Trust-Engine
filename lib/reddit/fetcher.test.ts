import { describe, expect, it } from "vitest";
import { fetchRedditTarget, RedditFetchError } from "./fetcher";

const postThing = {
  kind: "t3",
  data: {
    id: "abc123",
    subreddit: "startups",
    title: "How should we validate this idea?",
    selftext: "We are deciding what to build first.",
    permalink: "/r/startups/comments/abc123/how_should_we_validate/",
    score: 42,
    created_utc: 1_700_000_000,
    num_comments: 3,
    over_18: false
  }
};

const commentsResponse = [
  {
    data: {
      children: [postThing]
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
            body: "Talk to users first. You should check whether they already pay.",
            score: 10,
            created_utc: 1_700_000_100,
            controversiality: 0,
            replies: {
              data: {
                children: [
                  {
                    kind: "t1",
                    data: {
                      id: "ghi789",
                      parent_id: "t1_def456",
                      body: "[removed]",
                      score: 1,
                      created_utc: 1_700_000_200,
                      controversiality: 0,
                      replies: ""
                    }
                  }
                ]
              }
            }
          }
        }
      ]
    }
  }
];

const communityResponse = {
  data: {
    children: [
      postThing,
      {
        kind: "t3",
        data: {
          ...postThing.data,
          id: "xyz999",
          permalink: "/r/startups/comments/xyz999/second_post/"
        }
      }
    ]
  }
};

describe("fetchRedditTarget", () => {
  it("fetches and normalizes a comment target", async () => {
    const fetchImpl = jsonFetch(commentsResponse);
    const result = await fetchRedditTarget(
      {
        type: "comment",
        url: "https://www.reddit.com/r/startups/comments/abc123/title/def456/",
        subreddit: "startups",
        postId: "abc123",
        commentId: "def456"
      },
      { postCommentLimit: 10 },
      fetchImpl
    );

    expect(result.posts[0]?.title).toBe("How should we validate this idea?");
    expect(result.targetComment?.id).toBe("def456");
    expect(result.comments).toHaveLength(2);
    expect(result.comments[1]?.isRemoved).toBe(true);
    expect(result.comments[1]?.depth).toBe(1);
  });

  it("fetches and normalizes a post target", async () => {
    const fetchImpl = jsonFetch(commentsResponse);
    const result = await fetchRedditTarget(
      {
        type: "post",
        url: "https://www.reddit.com/r/startups/comments/abc123/title/",
        subreddit: "startups",
        postId: "abc123"
      },
      { postCommentLimit: 1 },
      fetchImpl
    );

    expect(result.posts).toHaveLength(1);
    expect(result.comments).toHaveLength(1);
    expect(result.sample.limitDescription).toBe("up to 1 comments");
  });

  it("fetches community posts and recent comment samples", async () => {
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      calls.push(String(url));
      return new Response(
        JSON.stringify(calls.length === 1 ? communityResponse : commentsResponse),
        {
          status: 200,
          headers: { "Content-Type": "application/json" }
        }
      );
    };

    const result = await fetchRedditTarget(
      {
        type: "community",
        url: "https://www.reddit.com/r/startups/",
        subreddit: "startups"
      },
      { communityPostLimit: 2, communityCommentsPerPost: 1 },
      fetchImpl
    );

    expect(calls).toHaveLength(3);
    expect(result.posts).toHaveLength(2);
    expect(result.comments).toHaveLength(2);
    expect(result.sample.posts).toBe(2);
  });

  it("throws clear error for rate limits", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response("rate limited", { status: 429 });

    await expect(
      fetchRedditTarget(
        {
          type: "post",
          url: "https://www.reddit.com/r/startups/comments/abc123/title/",
          subreddit: "startups",
          postId: "abc123"
        },
        {},
        fetchImpl
      )
    ).rejects.toMatchObject({
      name: "RedditFetchError",
      status: 429,
      message: "Reddit rate limit reached. Try again later."
    });
  });

  it("throws clear error when Reddit blocks public JSON", async () => {
    const fetchImpl: typeof fetch = async () =>
      new Response("forbidden", { status: 403 });

    await expect(
      fetchRedditTarget(
        {
          type: "community",
          url: "https://www.reddit.com/r/startups/",
          subreddit: "startups"
        },
        {},
        fetchImpl
      )
    ).rejects.toMatchObject({
      name: "RedditFetchError",
      status: 403,
      message:
        "Reddit denied the public JSON request. Configure Reddit API access or use an exported thread JSON."
    });
  });
});

function jsonFetch(json: unknown): typeof fetch {
  return async () =>
    new Response(JSON.stringify(json), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
}
