import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { tenants, type Database } from "@workspace/db";
import { eq } from "drizzle-orm";

import { DATABASE } from "../db/db.constants.js";
import { hashApiKey } from "./api-key.js";
import type { AuthedRequest } from "./auth.types.js";

const BEARER_PREFIX = "Bearer ";

/**
 * Resolves the tenant from the `Authorization: Bearer <apiKey>` header by
 * hashing the key and looking it up in `tenants.apiKeyHash`. The resolved
 * tenantId is attached to the request — callers can never assert their own
 * tenant. Every tenant-scoped route must be guarded by this.
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const header = request.headers.authorization;

    if (!header || !header.startsWith(BEARER_PREFIX)) {
      throw new UnauthorizedException("Missing or malformed Authorization header");
    }

    const rawKey = header.slice(BEARER_PREFIX.length).trim();
    if (rawKey.length === 0) {
      throw new UnauthorizedException("Empty API key");
    }

    const [tenant] = await this.db
      .select({ id: tenants.id })
      .from(tenants)
      .where(eq(tenants.apiKeyHash, hashApiKey(rawKey)))
      .limit(1);

    if (!tenant) {
      throw new UnauthorizedException("Invalid API key");
    }

    request.tenantId = tenant.id;
    return true;
  }
}
