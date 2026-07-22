import { createHash, randomBytes } from "node:crypto";

const API_KEY_PREFIX = "rsv_";

/** Generate a new random API key. The raw value is shown to the caller once. */
export function generateApiKey(): string {
  return API_KEY_PREFIX + randomBytes(24).toString("base64url");
}

/**
 * Hash an API key for storage/lookup. Keys are never stored or logged in
 * plaintext — only this SHA-256 hex digest lives in `tenants.apiKeyHash`.
 */
export function hashApiKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}
