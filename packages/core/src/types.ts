import { EMBEDDING_DIMENSIONS } from "@workspace/db";

// Re-export so consumers of core have a single source for the locked dimension.
export { EMBEDDING_DIMENSIONS };

/**
 * A citation returned alongside a grounded answer. This is the locked contract
 * shared across the core engine, the REST API, and the client SDK — keep it in
 * sync everywhere.
 */
export interface Citation {
  documentId: string;
  documentName: string;
  chunkIndex: number;
  snippet: string;
  /** Cosine similarity of the source chunk to the query, in [0, 1]. */
  score: number;
}

/** A piece of a document produced by the chunker, before embedding. */
export interface TextChunk {
  content: string;
  /** Zero-based position of this chunk within its source document. */
  index: number;
}

/** Options controlling how documents are split into chunks. */
export interface ChunkOptions {
  /** Target maximum characters per chunk. */
  maxChars: number;
  /** Characters of overlap carried between consecutive chunks. */
  overlap: number;
}

/** A chunk retrieved from the store, with its similarity score. */
export interface RetrievedChunk {
  documentId: string;
  documentName: string;
  chunkIndex: number;
  content: string;
  /** Cosine similarity to the query, in [0, 1]. */
  score: number;
}
