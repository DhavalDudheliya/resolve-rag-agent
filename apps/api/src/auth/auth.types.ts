import type { Request } from "express";

/** Request augmented with the tenant resolved from the API key by ApiKeyGuard. */
export interface AuthedRequest extends Request {
  tenantId?: string;
}
