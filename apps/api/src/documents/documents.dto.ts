import { z } from "zod";

/** Max inline document size (~1MB of text) — a guardrail on ingestion input. */
const MAX_CONTENT_CHARS = 1_000_000;

export const createDocumentSchema = z.object({
  name: z.string().min(1).max(255),
  content: z.string().min(1).max(MAX_CONTENT_CHARS),
});

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
