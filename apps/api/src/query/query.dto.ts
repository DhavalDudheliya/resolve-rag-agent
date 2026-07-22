import { z } from "zod";

export const querySchema = z.object({
  question: z.string().min(1).max(2000),
  topK: z.number().int().positive().max(20).optional(),
});

export type QueryInput = z.infer<typeof querySchema>;
