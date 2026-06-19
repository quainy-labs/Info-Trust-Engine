import type { RedditTarget } from "@/lib/reddit-url";
import type {
  FetchedRedditTarget,
  NormalizedRedditComment,
  NormalizedRedditPost,
  RedditFetchOptions
} from "./types";

type FetchLike = typeof fetch;

type RedditListing = {
  data?: {
    children?: RedditThing[];
  };
};

type RedditThing = {
  kind: string;
  data?: Record<string, unknown>;
};

const DEFAULT_OPTIONS: RedditFetchOptions = {
  postCommentLimit: 100,
  communityPostLimit: 10,
  communityCommentsPerPost: 10
};

export class RedditFetchError extends Error {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message);
    this.name = "RedditFetchError";
  }
}

export async function fetchRedditTarget(
  target: RedditTarget,
  options: Partial<RedditFetchOptions> = {},
  fetchImpl: FetchLike = fetch
): Promise<FetchedRedditTarget> {
  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };

  if (target.type === "community") {
    return fetchCommunityTarget(target, mergedOptions, fetchImpl);
  }

  return fetchPostOrCommentTarget(target, mergedOptions, fetchImpl);
}

async function fetchPostOrCommentTarget(
  target: RedditTarget,
  options: RedditFetchOptions,
  fetchImpl: FetchLike
): Promise<FetchedRedditTarget> {
  if (!target.postId) {
    throw new RedditFetchError("Reddit post id is required for post/comment fetch.");
  }

  const json = await fetchJson(
    buildCommentsUrl(target, options.postCommentLimit),
    fetchImpl
  );
  const { post, comments } = normalizeCommentsResponse(json, target, {
    commentLimit: options.postCommentLimit
  });
  const targetComment = target.commentId
    ? comments.find((comment) => comment.id === target.commentId)
    : undefined;

  if (target.type === "comment" && !targetComment) {
    throw new RedditFetchError("Target comment was not found in fetched thread.");
  }

  return {
    target,
    posts: [post],
    comments,
    targetComment,
    sample: {
      posts: 1,
      comments: comments.length,
      limitDescription: `up to ${options.postCommentLimit} comments`
    }
  };
}

async function fetchCommunityTarget(
  target: RedditTarget,
  options: RedditFetchOptions,
  fetchImpl: FetchLike
): Promise<FetchedRedditTarget> {
  const listing = await fetchJson(
    `https://www.reddit.com/r/${target.subreddit}/new.json?limit=${options.communityPostLimit}&raw_json=1`,
    fetchImpl
  );
  const posts = normalizeCommunityListing(listing).slice(
    0,
    options.communityPostLimit
  );
  const comments: NormalizedRedditComment[] = [];

  for (const post of posts) {
    const postTarget: RedditTarget = {
      type: "post",
      url: post.url,
      subreddit: post.subreddit,
      postId: post.id
    };
    const postJson = await fetchJson(
      buildCommentsUrl(postTarget, options.communityCommentsPerPost),
      fetchImpl
    );
    const normalized = normalizeCommentsResponse(postJson, postTarget, {
      commentLimit: options.communityCommentsPerPost
    });
    comments.push(...normalized.comments);
  }

  return {
    target,
    posts,
    comments,
    sample: {
      posts: posts.length,
      comments: comments.length,
      limitDescription: `up to ${options.communityPostLimit} recent posts and ${options.communityCommentsPerPost} comments per post`
    }
  };
}

async function fetchJson(url: string, fetchImpl: FetchLike): Promise<unknown> {
  const response = await fetchImpl(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "InfoTrustEngine/0.1 market-test"
    },
    next: {
      revalidate: 60
    }
  });

  if (!response.ok) {
    const message = errorMessageForStatus(response.status);
    throw new RedditFetchError(message, response.status);
  }

  return response.json();
}

function errorMessageForStatus(status: number) {
  if (status === 403) {
    return "Reddit denied the public JSON request. Configure Reddit API access or use an exported thread JSON.";
  }
  if (status === 429) {
    return "Reddit rate limit reached. Try again later.";
  }
  return `Reddit fetch failed with status ${status}.`;
}

function buildCommentsUrl(target: RedditTarget, limit: number) {
  const postId = encodeURIComponent(target.postId ?? "");
  const subreddit = encodeURIComponent(target.subreddit);
  const base =
    target.subreddit === "unknown"
      ? `https://www.reddit.com/comments/${postId}.json`
      : `https://www.reddit.com/r/${subreddit}/comments/${postId}.json`;
  const params = new URLSearchParams({
    limit: String(limit),
    raw_json: "1",
    sort: "confidence"
  });
  return `${base}?${params.toString()}`;
}

function normalizeCommunityListing(json: unknown): NormalizedRedditPost[] {
  const listing = asListing(json);
  return getChildren(listing)
    .filter((child) => child.kind === "t3")
    .map((child) => normalizePost(child.data ?? {}));
}

function normalizeCommentsResponse(
  json: unknown,
  target: RedditTarget,
  options: { commentLimit: number }
) {
  if (!Array.isArray(json) || json.length < 2) {
    throw new RedditFetchError("Reddit comments response had unexpected shape.");
  }

  const postListing = asListing(json[0]);
  const commentsListing = asListing(json[1]);
  const postThing = getChildren(postListing).find((child) => child.kind === "t3");

  if (!postThing?.data) {
    throw new RedditFetchError("Reddit post was not found in response.");
  }

  const post = normalizePost(postThing.data);
  const comments = flattenComments(
    getChildren(commentsListing),
    post.id,
    [`t3_${target.postId ?? post.id}`],
    0,
    options.commentLimit
  );

  return { post, comments };
}

function flattenComments(
  things: RedditThing[],
  postId: string,
  ancestorIds: string[],
  depth: number,
  limit: number
): NormalizedRedditComment[] {
  const comments: NormalizedRedditComment[] = [];

  for (const thing of things) {
    if (comments.length >= limit) {
      break;
    }

    if (thing.kind !== "t1" || !thing.data) {
      continue;
    }

    const comment = normalizeComment(thing.data, postId, ancestorIds, depth);
    comments.push(comment);

    const replies = asOptionalListing(thing.data.replies);
    if (replies && comments.length < limit) {
      comments.push(
        ...flattenComments(
          getChildren(replies),
          postId,
          [...ancestorIds, comment.id],
          depth + 1,
          limit - comments.length
        )
      );
    }
  }

  return comments;
}

function normalizePost(data: Record<string, unknown>): NormalizedRedditPost {
  const id = asString(data.id);
  const subreddit = asString(data.subreddit);
  const permalink = asString(data.permalink);

  return {
    id,
    subreddit,
    title: asString(data.title),
    body: asString(data.selftext),
    url: permalink ? `https://www.reddit.com${permalink}` : asString(data.url),
    score: asNumber(data.score),
    createdUtc: toIsoDate(data.created_utc),
    metadata: {
      numComments: asNumber(data.num_comments),
      over18: Boolean(data.over_18)
    }
  };
}

function normalizeComment(
  data: Record<string, unknown>,
  postId: string,
  ancestorIds: string[],
  depth: number
): NormalizedRedditComment {
  const body = asString(data.body);

  return {
    id: asString(data.id),
    postId,
    parentId: stripThingPrefix(asString(data.parent_id)),
    ancestorIds,
    depth,
    body,
    score: asNumber(data.score),
    createdUtc: toIsoDate(data.created_utc),
    isDeleted: body === "[deleted]",
    isRemoved: body === "[removed]",
    language: "en",
    metadata: {
      collapsed: Boolean(data.collapsed),
      controversiality: asNumber(data.controversiality)
    }
  };
}

function asListing(value: unknown): RedditListing {
  if (!isRecord(value)) {
    throw new RedditFetchError("Reddit listing had unexpected shape.");
  }
  return value as RedditListing;
}

function asOptionalListing(value: unknown): RedditListing | null {
  if (!value || typeof value === "string") {
    return null;
  }
  return asListing(value);
}

function getChildren(listing: RedditListing): RedditThing[] {
  return listing.data?.children ?? [];
}

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function toIsoDate(value: unknown) {
  const seconds = asNumber(value);
  return seconds ? new Date(seconds * 1000).toISOString() : "";
}

function stripThingPrefix(value: string) {
  return value.includes("_") ? value.split("_").slice(1).join("_") : value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
