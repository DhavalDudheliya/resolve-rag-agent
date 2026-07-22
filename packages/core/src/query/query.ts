import { generateText } from "ai";

import type { EngineConfig } from "../config.js";
import { retrieve, DEFAULT_TOP_K } from "../retrieve/retrieve.js";
import type { Citation, RetrievedChunk } from "../types.js";

export interface QueryParams {
  config: EngineConfig;
  /** Tenant that owns the request — scopes all retrieval. */
  tenantId: string;
  question: string;
  topK?: number;
}

export interface QueryResult {
  answer: string;
  citations: Citation[];
  /** True when retrieval confidence was too low and generation was skipped. */
  refused: boolean;
}

/**
 * Below this top-chunk cosine similarity we treat the knowledge base as not
 * containing the answer and refuse rather than risk hallucinating. Tuned by the
 * eval harness (Day 10); a conservative default for now.
 */
export const MIN_CONFIDENCE = 0.25;

const SNIPPET_MAX_CHARS = 300;

const REFUSAL_ANSWER =
  "I don't have enough information in the knowledge base to answer that.";

function toCitation(chunk: RetrievedChunk): Citation {
  return {
    documentId: chunk.documentId,
    documentName: chunk.documentName,
    chunkIndex: chunk.chunkIndex,
    snippet: chunk.content.slice(0, SNIPPET_MAX_CHARS),
    score: chunk.score,
  };
}

function buildPrompt(question: string, chunks: RetrievedChunk[]): string {
  const context = chunks
    .map((chunk, i) => `[${i + 1}] (${chunk.documentName})\n${chunk.content}`)
    .join("\n\n");
  return `Context:\n${context}\n\nQuestion: ${question}`;
}

const SYSTEM_PROMPT = [
  "You are a helpful assistant answering questions strictly from the provided context.",
  "Only use facts present in the context. If the context does not contain the answer,",
  `say exactly: "${REFUSAL_ANSWER}"`,
  "Be concise. Do not invent sources or details.",
].join(" ");

/**
 * Pure RAG: retrieve the top-K chunks for the question, then generate a grounded
 * answer with citations. Refuses (without calling the model) when retrieval
 * confidence is too low.
 */
export async function answerQuery(params: QueryParams): Promise<QueryResult> {
  const { config, tenantId, question, topK = DEFAULT_TOP_K } = params;

  const chunks = await retrieve({ db: config.db, tenantId, query: question, topK });
  const best = chunks[0];

  if (!best || best.score < MIN_CONFIDENCE) {
    return { answer: REFUSAL_ANSWER, citations: [], refused: true };
  }

  const { text } = await generateText({
    model: config.languageModel,
    system: SYSTEM_PROMPT,
    prompt: buildPrompt(question, chunks),
  });

  return {
    answer: text.trim(),
    citations: chunks.map(toCitation),
    refused: false,
  };
}
