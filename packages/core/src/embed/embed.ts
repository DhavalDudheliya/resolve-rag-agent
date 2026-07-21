import {
  pipeline,
  type FeatureExtractionPipeline,
} from "@huggingface/transformers";

import { EMBEDDING_DIMENSIONS } from "../types.js";

/**
 * Embedding model — locked to all-MiniLM-L6-v2 (384 dims). The `Xenova/` repo
 * ships the ONNX weights Transformers.js runs locally in Node, for free.
 */
export const EMBEDDING_MODEL = "Xenova/all-MiniLM-L6-v2";

// The pipeline downloads model weights on first use (~90MB, then cached) and is
// expensive to construct, so load it once and reuse it across calls.
let extractorPromise: Promise<FeatureExtractionPipeline> | null = null;

function getExtractor(): Promise<FeatureExtractionPipeline> {
  if (!extractorPromise) {
    extractorPromise = pipeline("feature-extraction", EMBEDDING_MODEL);
  }
  return extractorPromise;
}

/**
 * Embed one or more texts into normalized 384-dim vectors using Transformers.js
 * (`all-MiniLM-L6-v2`), locally and for free.
 *
 * Returns one vector per input, in the same order, each of length
 * {@link EMBEDDING_DIMENSIONS}. Mean pooling + L2 normalization make the vectors
 * directly comparable by cosine similarity (which pgvector's `<=>` uses).
 */
export async function embed(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  const extractor = await getExtractor();
  const output = await extractor(texts, { pooling: "mean", normalize: true });
  const vectors = output.tolist() as number[][];

  for (const vector of vectors) {
    if (vector.length !== EMBEDDING_DIMENSIONS) {
      throw new Error(
        `embed: expected ${EMBEDDING_DIMENSIONS}-dim vectors, got ${vector.length}`,
      );
    }
  }

  return vectors;
}

/** Convenience wrapper for embedding a single text. */
export async function embedOne(text: string): Promise<number[]> {
  const [vector] = await embed([text]);
  if (!vector) {
    throw new Error("embed returned no vector for the input text");
  }
  return vector;
}
