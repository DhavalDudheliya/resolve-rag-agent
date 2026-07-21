import { describe, expect, it } from "vitest";

import { chunkText, DEFAULT_CHUNK_OPTIONS } from "./chunk.js";

describe("chunkText", () => {
  it("returns a single chunk when text is shorter than maxChars", () => {
    const chunks = chunkText("hello world", { maxChars: 100, overlap: 10 });
    expect(chunks).toEqual([{ content: "hello world", index: 0 }]);
  });

  it("returns no chunks for empty or whitespace-only text", () => {
    expect(chunkText("")).toEqual([]);
    expect(chunkText("   \n\t  ")).toEqual([]);
  });

  it("splits into fixed-size windows that overlap", () => {
    // 10 chars, window 4, overlap 1 => step 3. Starts at 0,3,6; last window
    // reaches the end so no trailing partial chunk.
    const chunks = chunkText("abcdefghij", { maxChars: 4, overlap: 1 });
    expect(chunks.map((c) => c.content)).toEqual(["abcd", "defg", "ghij"]);
    expect(chunks.map((c) => c.index)).toEqual([0, 1, 2]);
  });

  it("carries overlap characters between consecutive chunks", () => {
    const chunks = chunkText("abcdefgh", { maxChars: 4, overlap: 2 });
    // step 2 => starts 0,2,4; window at 4 reaches the end.
    expect(chunks.map((c) => c.content)).toEqual(["abcd", "cdef", "efgh"]);
    // last two chars of chunk 0 equal first two of chunk 1
    expect(chunks[0]!.content.slice(-2)).toBe(chunks[1]!.content.slice(0, 2));
  });

  it("is deterministic", () => {
    const text = "The quick brown fox jumps over the lazy dog.".repeat(5);
    const opts = { maxChars: 30, overlap: 8 };
    expect(chunkText(text, opts)).toEqual(chunkText(text, opts));
  });

  it("covers the whole input with no gaps between chunk starts", () => {
    const text = "0123456789ABCDEF";
    const chunks = chunkText(text, { maxChars: 6, overlap: 2 });
    // Reconstructing by taking each chunk's non-overlapping head must equal input.
    const step = 6 - 2;
    const rebuilt = chunks.map((c) => c.content.slice(0, step)).join("");
    expect(rebuilt).toBe(text);
  });

  describe("validation", () => {
    it("rejects non-positive maxChars", () => {
      expect(() => chunkText("x", { maxChars: 0, overlap: 0 })).toThrow(/maxChars/);
    });

    it("rejects negative overlap", () => {
      expect(() => chunkText("x", { maxChars: 10, overlap: -1 })).toThrow(/overlap/);
    });

    it("rejects overlap >= maxChars", () => {
      expect(() => chunkText("x", { maxChars: 10, overlap: 10 })).toThrow(/overlap/);
    });
  });

  it("exposes sane defaults", () => {
    expect(DEFAULT_CHUNK_OPTIONS.maxChars).toBeGreaterThan(DEFAULT_CHUNK_OPTIONS.overlap);
  });
});
