import { z } from "zod";

export const taskTypes = ["chat","classification/extraction","summarisation","code generation","RAG/Q&A","agentic/multi-step"] as const;
export const qualityTypes = ["frontier","good enough","cheapest"] as const;

export const workloadSchema = z.object({
  provider: z.enum(["OpenAI","Anthropic","Google","Mistral","DeepSeek","Groq"]),
  model: z.string().min(1).max(80),
  requests: z.number().int().min(1).max(100_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(2_000_000),
  task: z.enum(taskTypes),
  quality: z.enum(qualityTypes),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
  inferred: z.array(z.string()).optional(),
});

export const workloadsSchema = z.object({ lines: z.array(workloadSchema).min(1).max(12) });
export type WorkloadLine = z.infer<typeof workloadSchema>;
