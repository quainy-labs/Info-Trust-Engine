import {
  evaluatorInputSchema,
  evaluatorOutputSchema,
  type EvaluatorInput,
  type EvaluatorOutput
} from "./schema";

export type Evaluator = {
  evaluate(input: EvaluatorInput): Promise<EvaluatorOutput>;
};

export async function evaluateWithRetry(
  evaluator: Evaluator,
  input: EvaluatorInput,
  retries = 1
) {
  evaluatorInputSchema.parse(input);

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const output = await evaluator.evaluate(input);
      return evaluatorOutputSchema.parse(output);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}
