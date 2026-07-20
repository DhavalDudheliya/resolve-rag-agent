import { describe, expect, it } from "vitest";

import {
  DEFAULT_CHUNK_OPTIONS,
  DEFAULT_MAX_STEPS,
  DEFAULT_TOP_K,
  EMBEDDING_DIMENSIONS,
  chunkText,
  embed,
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

  it("exports engine functions that are not yet implemented", () => {
    // Skeleton stubs throw until their day; asserts the surface is wired.
    expect(() => chunkText("hi")).toThrow(/not implemented/i);
    expect(() => embed(["hi"])).toThrow(/not implemented/i);
  });
});

describe("engine behavior (implemented in later days)", () => {
  it.todo("embed returns one 384-dim vector per input text (Day 2)");
  it.todo("chunkText splits deterministically with overlap (Day 2)");
  it.todo("retrieve scopes results to the given tenantId (Day 4/5)");
  it.todo("answerQuery refuses when retrieval confidence is low (Day 4/7)");
  void retrieve;
});
