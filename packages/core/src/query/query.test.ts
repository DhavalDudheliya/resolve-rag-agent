import { beforeEach, describe, expect, it, vi } from "vitest";

import type { EngineConfig } from "../config.js";
import type { RetrievedChunk } from "../types.js";

// Mock the retrieval and LLM boundaries so these are deterministic unit tests
// with no DB or network.
vi.mock("../retrieve/retrieve.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../retrieve/retrieve.js")>()),
  retrieve: vi.fn(),
}));
vi.mock("ai", () => ({ generateText: vi.fn() }));

import { generateText } from "ai";

import { retrieve } from "../retrieve/retrieve.js";
import { answerQuery, MIN_CONFIDENCE } from "./query.js";

const mockRetrieve = vi.mocked(retrieve);
const mockGenerate = vi.mocked(generateText);

const config = {
  db: {} as unknown,
  languageModel: {} as unknown,
} as EngineConfig;

function chunk(score: number): RetrievedChunk {
  return {
    documentId: "doc-1",
    documentName: "kb.md",
    chunkIndex: 0,
    content: "Resolve is a multi-tenant RAG service.",
    score,
  };
}

describe("answerQuery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("refuses without calling the model when nothing is retrieved", async () => {
    mockRetrieve.mockResolvedValue([]);
    const result = await answerQuery({ config, tenantId: "t1", question: "hi" });
    expect(result.refused).toBe(true);
    expect(result.citations).toEqual([]);
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it("refuses when top similarity is below the confidence floor", async () => {
    mockRetrieve.mockResolvedValue([chunk(MIN_CONFIDENCE - 0.01)]);
    const result = await answerQuery({ config, tenantId: "t1", question: "hi" });
    expect(result.refused).toBe(true);
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it("generates a grounded answer with citations when confident", async () => {
    mockRetrieve.mockResolvedValue([chunk(0.82)]);
    mockGenerate.mockResolvedValue({
      text: "  Resolve is a RAG service.  ",
    } as Awaited<ReturnType<typeof generateText>>);

    const result = await answerQuery({ config, tenantId: "t1", question: "what is resolve?" });

    expect(result.refused).toBe(false);
    expect(result.answer).toBe("Resolve is a RAG service.");
    expect(result.citations).toHaveLength(1);
    expect(result.citations[0]).toMatchObject({
      documentId: "doc-1",
      documentName: "kb.md",
      chunkIndex: 0,
      score: 0.82,
    });
    expect(mockGenerate).toHaveBeenCalledOnce();
  });

  it("scopes retrieval to the given tenantId", async () => {
    mockRetrieve.mockResolvedValue([]);
    await answerQuery({ config, tenantId: "tenant-xyz", question: "hi", topK: 3 });
    expect(mockRetrieve).toHaveBeenCalledWith(
      expect.objectContaining({ tenantId: "tenant-xyz", topK: 3 }),
    );
  });
});
