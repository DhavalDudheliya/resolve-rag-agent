import { createDb, tenants } from "@workspace/db";

import { generateApiKey, hashApiKey } from "../auth/api-key.js";
import { loadEnv } from "../config/env.js";

/**
 * Dev utility: create a tenant and print its API key once. This is the only way
 * to mint a key until the key-management endpoints land. Run after `build`:
 *   node dist/scripts/seed-tenant.js "My Tenant"
 *
 * console output is the CLI's interface here, so stdout writes are intentional.
 */
async function main(): Promise<void> {
  const env = loadEnv();
  const db = createDb(env.DATABASE_URL);
  const name = process.argv[2] ?? "dev-tenant";
  const rawKey = generateApiKey();

  const [tenant] = await db
    .insert(tenants)
    .values({ name, apiKeyHash: hashApiKey(rawKey) })
    .returning({ id: tenants.id, name: tenants.name });

  process.stdout.write(
    `Created tenant ${JSON.stringify(tenant)}\nAPI key (shown once): ${rawKey}\n`,
  );
  process.exit(0);
}

main().catch((error: unknown) => {
  process.stderr.write(`Seed failed: ${String(error)}\n`);
  process.exit(1);
});
