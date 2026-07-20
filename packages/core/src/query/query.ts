import type { EngineConfig } from "../config.js";
import type { Citation } from "../types.js";
import { DEFAULT_TOP_K } from "../retrieve/retrieve.js";

export interface QueryParams {
  config: EngineConfig;
  /** Tenant that owns the request — scopes all retrieval. */
  tenantId: string;
  question: string;
  topK?: number;
}

export interface QueryResult {
  answer: string;
  citations: Citation[];
}

/**
 * Pure RAG: retrieve the top-K chunks for the question, then generate a grounded
 * answer with citations. Refuses when retrieval confidence is too low.
 *
 * Implemented in Day 4.
 */
export function answerQuery(_params: QueryParams): Promise<QueryResult> {
  void DEFAULT_TOP_K;
  throw new Error("Not implemented: answerQuery (Day 4)");
}
