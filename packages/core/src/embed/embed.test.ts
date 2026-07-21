import { describe, expect, it } from "vitest";

import { EMBEDDING_DIMENSIONS } from "../types.js";
import { embed, embedOne } from "./embed.js";

function dot(a: number[], b: number[]): number {
  return a.reduce((sum, value, i) => sum + value * b[i]!, 0);
}

function l2Norm(v: number[]): number {
  return Math.sqrt(dot(v, v));
}

// Runs the real model locally. First run downloads weights (~90MB) then caches,
// so the timeout is generous. Deterministic once cached — no network LLM calls.
describe("embed (integration)", () => {
  it("returns one 384-dim vector per input text", async () => {
    const vectors = await embed(["hello world", "another sentence"]);
    expect(vectors).toHaveLength(2);
    for (const vector of vectors) {
      expect(vector).toHaveLength(EMBEDDING_DIMENSIONS);
    }
  }, 120_000);

  it("returns L2-normalized vectors (norm ~= 1)", async () => {
    const vector = await embedOne("resolve is a rag service");
    expect(l2Norm(vector)).toBeCloseTo(1, 5);
  }, 120_000);

  it("ranks similar text above unrelated text by cosine similarity", async () => {
    const [query, related, unrelated] = await embed([
      "How do I reset my password?",
      "Steps to change your account password.",
      "The chef seasoned the tomato soup.",
    ]);
    const simRelated = dot(query!, related!);
    const simUnrelated = dot(query!, unrelated!);
    expect(simRelated).toBeGreaterThan(simUnrelated);
  }, 120_000);

  it("returns an empty array for empty input without loading the model", async () => {
    expect(await embed([])).toEqual([]);
  });
});
