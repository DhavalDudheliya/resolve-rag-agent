import type { LanguageModel } from "ai";

import type { Database } from "@workspace/db";

/**
 * Runtime dependencies passed into the engine from the outside. Core is
 * framework-agnostic and never reads `process.env` or constructs providers
 * itself — the API app builds these and passes them in.
 */
export interface EngineConfig {
  db: Database;
  /**
   * Provider-agnostic language model instance from the Vercel AI SDK. Keeps the
   * model swappable (Gemini today) without core depending on a vendor SDK.
   */
  languageModel: LanguageModel;
}
