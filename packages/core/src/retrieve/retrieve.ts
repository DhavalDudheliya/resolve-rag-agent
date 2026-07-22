import { chunks, documents, type Database } from "@workspace/db";
import { and, cosineDistance, desc, eq, gt, sql } from "drizzle-orm";

import { embedOne } from "../embed/embed.js";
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
  /** Drop chunks below this cosine similarity (0..1). Default: no floor. */
  minScore?: number;
}

export const DEFAULT_TOP_K = 5;

/**
 * Retrieve the most similar chunks for a query within a tenant's knowledge base,
 * using the pgvector HNSW index with cosine distance (`<=>`). Results are ordered
 * by descending similarity.
 */
export async function retrieve(params: RetrieveParams): Promise<RetrievedChunk[]> {
  const { db, tenantId, query, topK = DEFAULT_TOP_K, minScore } = params;

  const queryVector = await embedOne(query);
  // Cosine similarity = 1 - cosine distance; both operands are L2-normalized.
  const similarity = sql<number>`1 - (${cosineDistance(chunks.embedding, queryVector)})`;

  const filters = [eq(chunks.tenantId, tenantId)];
  if (minScore !== undefined) {
    filters.push(gt(similarity, minScore));
  }

  return db
    .select({
      documentId: chunks.documentId,
      documentName: documents.name,
      chunkIndex: chunks.chunkIndex,
      content: chunks.content,
      score: similarity,
    })
    .from(chunks)
    .innerJoin(documents, eq(documents.id, chunks.documentId))
    .where(and(...filters))
    .orderBy(desc(similarity))
    .limit(topK);
}
