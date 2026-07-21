import { describe, expect, it } from "vitest";

import {
  DEFAULT_CHUNK_OPTIONS,
  DEFAULT_MAX_STEPS,
  DEFAULT_TOP_K,
  EMBEDDING_DIMENSIONS,
  chunkText,
  retrieve,
} from "./index.js";

describe("core public surface", () => {
  it("locks the embedding dimension at 384", () => {
    expect(EMBEDDING_DIMENSIONS).toBe(384);
  });

  it("exposes sensible defaults", () => {
    expect(DEFAULT_TOP_K).toBe(5);
    expect(DEFAULT_MAX_STEPS).toBe(5);
    expect(DEFAULT_CHUNK_OPTIONS.maxChars).toBeGreaterThan(
      DEFAULT_CHUNK_OPTIONS.overlap,
    );
  });

  it("re-exports the implemented engine functions", () => {
    expect(typeof chunkText).toBe("function");
    expect(chunkText("hello")).toEqual([{ content: "hello", index: 0 }]);
  });
});

describe("engine behavior (implemented in later days)", () => {
  it.todo("retrieve scopes results to the given tenantId (Day 4/5)");
  it.todo("answerQuery refuses when retrieval confidence is low (Day 4/7)");
  void retrieve;
});
