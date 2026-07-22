import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from "@nestjs/common";

import type { AuthedRequest } from "./auth.types.js";

/**
 * Injects the authenticated tenantId into a handler parameter. Requires
 * ApiKeyGuard to have run first; throws if it hasn't (a wiring bug, not a
 * client error).
 */
export const TenantId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<AuthedRequest>();
    if (!request.tenantId) {
      throw new InternalServerErrorException(
        "tenantId is not set — ApiKeyGuard must run before @TenantId()",
      );
    }
    return request.tenantId;
  },
);
