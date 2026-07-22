import type { ChunkOptions, TextChunk } from "../types.js";

export const DEFAULT_CHUNK_OPTIONS: ChunkOptions = {
  maxChars: 1000,
  overlap: 200,
};

/**
 * Split raw document text into overlapping chunks ready for embedding.
 *
 * Uses a fixed-size character window that steps forward by `maxChars - overlap`,
 * so consecutive chunks share `overlap` characters of context. Deterministic:
 * the same input always yields the same chunks, which is what the unit tests and
 * the eval harness rely on.
 *
 * Whitespace-only input yields no chunks. Text shorter than `maxChars` yields a
 * single chunk.
 */
export function chunkText(
  text: string,
  options: ChunkOptions = DEFAULT_CHUNK_OPTIONS,
): TextChunk[] {
  const { maxChars, overlap } = options;

  if (!Number.isInteger(maxChars) || maxChars <= 0) {
    throw new Error(`chunkText: maxChars must be a positive integer, got ${maxChars}`);
  }
  if (!Number.isInteger(overlap) || overlap < 0) {
    throw new Error(`chunkText: overlap must be a non-negative integer, got ${overlap}`);
  }
  if (overlap >= maxChars) {
    throw new Error(
      `chunkText: overlap (${overlap}) must be smaller than maxChars (${maxChars})`,
    );
  }

  if (text.trim().length === 0) {
    return [];
  }

  const step = maxChars - overlap;
  const chunks: TextChunk[] = [];

  for (let start = 0, index = 0; start < text.length; start += step, index++) {
    const content = text.slice(start, start + maxChars);
    chunks.push({ content, index });
    if (start + maxChars >= text.length) {
      break;
    }
  }

  return chunks;
}
