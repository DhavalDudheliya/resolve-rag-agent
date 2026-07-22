import type { EngineConfig } from "../config.js";
import type { Citation } from "../types.js";

export interface AgentParams {
  config: EngineConfig;
  /** Tenant that owns the request — scopes all knowledge-base access. */
  tenantId: string;
  input: string;
  /** Max tool-calling steps before the loop stops. */
  maxSteps?: number;
}

export const DEFAULT_MAX_STEPS = 5;

export interface AgentToolCall {
  toolName: string;
  args: unknown;
  result: unknown;
}

export interface AgentResult {
  answer: string;
  toolCalls: AgentToolCall[];
  citations: Citation[];
}

/**
 * Run the tool-using agent loop (Vercel AI SDK `streamText` with tools and a
 * step limit). Refuses / flags unknown when retrieval confidence is low.
 *
 * Implemented in Day 7.
 */
export function runAgent(_params: AgentParams): Promise<AgentResult> {
  throw new Error("Not implemented: runAgent (Day 7)");
}
