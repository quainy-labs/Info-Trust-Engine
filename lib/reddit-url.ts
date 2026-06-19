export type RedditTargetType = "comment" | "post" | "community";

export type RedditTarget = {
  type: RedditTargetType;
  url: string;
  subreddit: string;
  postId?: string;
  commentId?: string;
};

export type RedditUrlParseResult =
  | {
      ok: true;
      target: RedditTarget;
    }
  | {
      ok: false;
      error: string;
    };

const REDDIT_HOSTS = new Set([
  "reddit.com",
  "www.reddit.com",
  "old.reddit.com",
  "new.reddit.com",
  "np.reddit.com",
  "redd.it"
]);

export function parseRedditUrl(input: string): RedditUrlParseResult {
  const raw = input.trim();

  if (!raw) {
    return { ok: false, error: "Paste a Reddit comment, post, or community link." };
  }

  const url = toUrl(raw);

  if (!url || !isRedditHost(url.hostname)) {
    return { ok: false, error: "Use a valid Reddit URL." };
  }

  if (url.hostname === "redd.it") {
    return parseShortPostUrl(url);
  }

  const segments = url.pathname.split("/").filter(Boolean);
  const subredditIndex = segments.findIndex(
    (segment) => segment.toLowerCase() === "r"
  );

  if (subredditIndex === -1 || !segments[subredditIndex + 1]) {
    return { ok: false, error: "Reddit link must include a subreddit." };
  }

  const subreddit = segments[subredditIndex + 1];
  const afterSubreddit = segments.slice(subredditIndex + 2);

  if (afterSubreddit.length === 0) {
    return {
      ok: true,
      target: {
        type: "community",
        url: url.toString(),
        subreddit
      }
    };
  }

  if (afterSubreddit[0]?.toLowerCase() !== "comments") {
    return {
      ok: false,
      error: "Use a Reddit comment, post, or subreddit URL."
    };
  }

  const postId = afterSubreddit[1];

  if (!postId) {
    return { ok: false, error: "Reddit post URL is missing a post id." };
  }

  const commentId = findCommentId(afterSubreddit);

  return {
    ok: true,
    target: {
      type: commentId ? "comment" : "post",
      url: url.toString(),
      subreddit,
      postId,
      commentId
    }
  };
}

function toUrl(input: string): URL | null {
  const withProtocol = /^https?:\/\//i.test(input) ? input : `https://${input}`;

  try {
    return new URL(withProtocol);
  } catch {
    return null;
  }
}

function isRedditHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return REDDIT_HOSTS.has(normalized);
}

function parseShortPostUrl(url: URL): RedditUrlParseResult {
  const [postId] = url.pathname.split("/").filter(Boolean);

  if (!postId) {
    return { ok: false, error: "Short Reddit URL is missing a post id." };
  }

  return {
    ok: true,
    target: {
      type: "post",
      url: url.toString(),
      subreddit: "unknown",
      postId
    }
  };
}

function findCommentId(afterSubreddit: string[]): string | undefined {
  if (afterSubreddit.length < 4) {
    return undefined;
  }

  const possibleCommentId = afterSubreddit[3];

  if (!possibleCommentId || possibleCommentId.length < 3) {
    return undefined;
  }

  return possibleCommentId;
}
