import { evaluateWithRetry, mockEvaluator, schemaVersion } from "../evaluator";
import type { EvaluatorInput } from "../evaluator";
import { fetchRedditTarget, type FetchedRedditTarget } from "../reddit";
import { parseRedditUrl } from "../reddit-url";
import type { SampleReport } from "../report-types";
import { buildReportFromEvaluations } from "./report-builder";

type AnalyzeOptions = {
  fetchImpl?: typeof fetch;
};

export async function analyzeRedditUrl(
  url: string,
  options: AnalyzeOptions = {}
): Promise<SampleReport> {
  const parsed = parseRedditUrl(url);

  if (!parsed.ok) {
    throw new Error(parsed.error);
  }

  const fetched = await fetchRedditTarget(
    parsed.target,
    {
      postCommentLimit: 12,
      communityPostLimit: 3,
      communityCommentsPerPost: 4
    },
    options.fetchImpl ?? fetch
  );
  const inputs = buildEvaluatorInputs(fetched);
  const evaluations = await Promise.all(
    inputs.map(async ({ input, subject }) => ({
      subject,
      output: await evaluateWithRetry(mockEvaluator, input)
    }))
  );

  return buildReportFromEvaluations(fetched, evaluations);
}

function buildEvaluatorInputs(fetched: FetchedRedditTarget) {
  const post = fetched.posts[0];
  const comments =
    fetched.target.type === "comment" && fetched.targetComment
      ? [fetched.targetComment]
      : fetched.comments.slice(0, 12);

  if (!comments.length && post) {
    return [
      {
        subject: post,
        input: {
          schemaVersion,
          task: "evaluate_reddit_target",
          target: fetched.target,
          post: {
            id: post.id,
            title: post.title,
            body: post.body
          },
          context: {
            threadSummary: `Sample contains ${fetched.sample.posts} posts and ${fetched.sample.comments} comments.`
          },
          options: {
            verifyClaims: false,
            highStakesDomain: false,
            language: "en"
          }
        } satisfies EvaluatorInput
      }
    ];
  }

  return comments.map((comment) => {
    const parent = fetched.comments.find(
      (candidate) => candidate.id === comment.parentId
    );
    return {
      subject: comment,
      input: {
        schemaVersion,
        task: "evaluate_reddit_target",
        target: fetched.target,
        post: post
          ? {
              id: post.id,
              title: post.title,
              body: post.body
            }
          : undefined,
        comment: {
          id: comment.id,
          body: comment.body,
          depth: comment.depth,
          score: comment.score
        },
        context: {
          parentComment: parent?.body,
          ancestorSummary: comment.ancestorIds.join(" > "),
          threadSummary: `Sample contains ${fetched.sample.posts} posts and ${fetched.sample.comments} comments.`
        },
        options: {
          verifyClaims: false,
          highStakesDomain: false,
          language: comment.language
        }
      } satisfies EvaluatorInput
    };
  });
}
