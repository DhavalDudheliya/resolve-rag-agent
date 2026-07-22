import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { Inject, Injectable } from "@nestjs/common";
import { answerQuery, type QueryResult } from "@workspace/core";
import type { Database } from "@workspace/db";
import type { LanguageModel } from "ai";

import { loadEnv } from "../config/env.js";
import { DATABASE } from "../db/db.constants.js";
import type { QueryInput } from "./query.dto.js";

@Injectable()
export class QueryService {
  private readonly languageModel: LanguageModel;

  constructor(@Inject(DATABASE) private readonly db: Database) {
    const env = loadEnv();
    // The provider reads GOOGLE_GENERATIVE_AI_API_KEY from the environment.
    const google = createGoogleGenerativeAI({
      apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
    });
    this.languageModel = google(env.GEMINI_MODEL);
  }

  answer(tenantId: string, input: QueryInput): Promise<QueryResult> {
    return answerQuery({
      config: { db: this.db, languageModel: this.languageModel },
      tenantId,
      question: input.question,
      topK: input.topK,
    });
  }
}
