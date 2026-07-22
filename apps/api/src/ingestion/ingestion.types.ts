import { z } from "zod";

/** Payload for an ingestion job. Validated at the queue boundary in the worker. */
export const ingestionJobSchema = z.object({
  documentId: z.string().uuid(),
  tenantId: z.string().uuid(),
  content: z.string().min(1),
});

export type IngestionJob = z.infer<typeof ingestionJobSchema>;
