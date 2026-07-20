import type { ChunkOptions, TextChunk } from "../types.js";

export const DEFAULT_CHUNK_OPTIONS: ChunkOptions = {
  maxChars: 1000,
  overlap: 200,
};

/**
 * Split raw document text into overlapping chunks ready for embedding.
 *
 * Implemented in Day 2. Deterministic (no randomness) so it can be unit-tested.
 */
export function chunkText(
  _text: string,
  _options: ChunkOptions = DEFAULT_CHUNK_OPTIONS,
): TextChunk[] {
  throw new Error("Not implemented: chunkText (Day 2)");
}
