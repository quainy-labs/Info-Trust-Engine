import { describe, expect, it } from "vitest";
import { evaluateWithRetry, type Evaluator } from "./evaluator";
import { mockEvaluator } from "./mock-evaluator";
import { evaluatorOutputSchema, type EvaluatorInput } from "./schema";

const input: EvaluatorInput = {
  schemaVersion: "1.0",
  task: "evaluate_reddit_target",
  target: {
    type: "comment",
    url: "https://www.reddit.com/r/MachineLearning/comments/abc/title/def/",
    subreddit: "MachineLearning",
    postId: "abc",
    commentId: "def"
  },
  post: {
    id: "abc",
    title: "Does retrieval improve benchmark results?",
    body: "Discussion about a study comparing model answers."
  },
  comment: {
    id: "def",
    body: "The study says retrieval helps, but you should check the dataset.",
    depth: 1,
    score: 12
  },
  context: {
    parentComment: "Parent asks whether base model quality improved.",
    threadSummary: "Users compare retrieval-augmented systems and base models."
  },
  options: {
    verifyClaims: false,
    highStakesDomain: false,
    language: "en"
  }
};

describe("mockEvaluator", () => {
  it("returns schema-valid evaluator output", async () => {
    const output = await mockEvaluator.evaluate(input);
    expect(() => evaluatorOutputSchema.parse(output)).not.toThrow();
    expect(output.model).toBe("mock-evaluator");
    expect(output.scores.trust).toBeGreaterThan(0);
  });

  it("works through retry wrapper", async () => {
    const output = await evaluateWithRetry(mockEvaluator, input);
    expect(output.targetType).toBe("comment");
  });

  it("retries invalid evaluator output", async () => {
    let attempts = 0;
    const flakyEvaluator: Evaluator = {
      async evaluate() {
        attempts += 1;
        if (attempts === 1) {
          return { bad: "shape" } as unknown as Awaited<
            ReturnType<Evaluator["evaluate"]>
          >;
        }
        return mockEvaluator.evaluate(input);
      }
    };

    const output = await evaluateWithRetry(flakyEvaluator, input, 1);
    expect(output.model).toBe("mock-evaluator");
    expect(attempts).toBe(2);
  });
});
