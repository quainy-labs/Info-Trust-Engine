import type { Evaluator } from "./evaluator";
import {
  evaluatorOutputSchema,
  schemaVersion,
  promptVersion,
  type EvaluatorInput
} from "./schema";

type LlmEvaluatorConfig = {
  endpoint: string;
  apiKey: string;
  model: string;
};

export function createLlmEvaluator(config: LlmEvaluatorConfig): Evaluator {
  return {
    async evaluate(input: EvaluatorInput) {
      const response = await fetch(config.endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: config.model,
          schemaVersion,
          promptVersion,
          input
        })
      });

      if (!response.ok) {
        throw new Error(`LLM evaluator request failed: ${response.status}`);
      }

      const json: unknown = await response.json();
      return evaluatorOutputSchema.parse(json);
    }
  };
}

export function createConfiguredLlmEvaluator() {
  const endpoint = process.env.AI_EVALUATOR_ENDPOINT;
  const apiKey = process.env.AI_EVALUATOR_API_KEY;
  const model = process.env.AI_EVALUATOR_MODEL ?? "configured-model";

  if (!endpoint || !apiKey) {
    return null;
  }

  return createLlmEvaluator({ endpoint, apiKey, model });
}
