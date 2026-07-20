import { EMBEDDING_DIMENSIONS } from "../types.js";

/**
 * Embed one or more texts into 384-dim vectors using Transformers.js
 * (`all-MiniLM-L6-v2`), locally and for free.
 *
 * Implemented in Day 2. Returns one vector per input, each of length
 * {@link EMBEDDING_DIMENSIONS}.
 */
export function embed(_texts: string[]): Promise<number[][]> {
  void EMBEDDING_DIMENSIONS;
  throw new Error("Not implemented: embed (Day 2)");
}

/** Convenience wrapper for embedding a single text. */
export async function embedOne(text: string): Promise<number[]> {
  const [vector] = await embed([text]);
  if (!vector) {
    throw new Error("embed returned no vector for the input text");
  }
  return vector;
}
