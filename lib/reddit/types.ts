import type { RedditTarget } from "@/lib/reddit-url";

export type NormalizedRedditPost = {
  id: string;
  subreddit: string;
  title: string;
  body: string;
  url: string;
  score: number;
  createdUtc: string;
  metadata: Record<string, unknown>;
};

export type NormalizedRedditComment = {
  id: string;
  postId: string;
  parentId: string;
  ancestorIds: string[];
  depth: number;
  body: string;
  score: number;
  createdUtc: string;
  isDeleted: boolean;
  isRemoved: boolean;
  language: string;
  metadata: Record<string, unknown>;
};

export type FetchedRedditTarget = {
  target: RedditTarget;
  posts: NormalizedRedditPost[];
  comments: NormalizedRedditComment[];
  targetComment?: NormalizedRedditComment;
  sample: {
    posts: number;
    comments: number;
    limitDescription: string;
  };
};

export type RedditFetchOptions = {
  postCommentLimit: number;
  communityPostLimit: number;
  communityCommentsPerPost: number;
};
