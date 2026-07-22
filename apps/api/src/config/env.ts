import { config } from "dotenv";
import { z } from "zod";

// Load env from the app dir first, then fall back to the repo-root .env so a
// single root .env works for every workspace app.
config({ path: [".env", "../../.env"] });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  // Connection strings are validated by actually connecting; keep the schema
  // permissive here so non-http schemes (postgresql://, redis://) pass.
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  REDIS_URL: z.string().min(1, "REDIS_URL is required"),
  // Needed for generation (query/agent). Ingestion works without it.
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
  // Gemini model id used via the Vercel AI SDK.
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

/** Parse and cache the validated environment. Throws on invalid config. */
export function loadEnv(): Env {
  if (cached) {
    return cached;
  }
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  cached = parsed.data;
  return cached;
}
