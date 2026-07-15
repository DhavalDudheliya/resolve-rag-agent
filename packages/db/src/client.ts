import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema.js";

export type Database = ReturnType<typeof createDb>;

/**
 * Create a Drizzle client backed by postgres.js.
 * Pass a connection string explicitly, or set DATABASE_URL in the environment.
 */
export function createDb(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Provide a connection string to createDb() or set the env var.",
    );
  }
  const sql = postgres(connectionString);
  return drizzle(sql, { schema });
}
