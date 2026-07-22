import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Load the repo-root .env so DATABASE_URL is available to drizzle-kit.
config({ path: "../../.env" });

export default defineConfig({
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
});
