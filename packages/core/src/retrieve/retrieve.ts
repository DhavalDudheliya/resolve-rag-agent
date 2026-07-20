import type { Database } from "@workspace/db";

import type { RetrievedChunk } from "../types.js";

export interface RetrieveParams {
  db: Database;
  /**
   * Tenant that owns the query. REQUIRED — every retrieval is scoped to a single
   * tenant so tenants never see each other's chunks. Never derive this from
   * caller-supplied request data; it comes from the authenticated API key.
   */
  tenantId: string;
  query: string;
  /** Number of nearest chunks to return. */
  topK?: number;
}

export const DEFAULT_TOP_K = 5;

/**
 * Retrieve the most similar chunks for a query within a tenant's knowledge base,
 * using the pgvector HNSW index with cosine distance (`<=>`).
 *
 * Implemented in Day 4.
 */
export function retrieve(_params: RetrieveParams): Promise<RetrievedChunk[]> {
  throw new Error("Not implemented: retrieve (Day 4)");
}
