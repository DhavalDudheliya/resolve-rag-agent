// Public surface of the Resolve engine. Framework-agnostic: no NestJS, no HTTP,
// no env reads — callers pass an EngineConfig in.

export type {
  Citation,
  TextChunk,
  ChunkOptions,
  RetrievedChunk,
} from "./types.js";
export { EMBEDDING_DIMENSIONS } from "./types.js";

export type { EngineConfig } from "./config.js";

export { chunkText, DEFAULT_CHUNK_OPTIONS } from "./chunk/chunk.js";
export { embed, embedOne } from "./embed/embed.js";
export { retrieve, DEFAULT_TOP_K } from "./retrieve/retrieve.js";
export type { RetrieveParams } from "./retrieve/retrieve.js";
export { answerQuery } from "./query/query.js";
export type { QueryParams, QueryResult } from "./query/query.js";
export { runAgent, DEFAULT_MAX_STEPS } from "./agent/agent.js";
export type { AgentParams, AgentResult, AgentToolCall } from "./agent/agent.js";
