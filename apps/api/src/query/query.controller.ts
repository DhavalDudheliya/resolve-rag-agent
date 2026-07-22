import { Body, Controller, Post, UseGuards } from "@nestjs/common";

import { ApiKeyGuard } from "../auth/auth.guard.js";
import { TenantId } from "../auth/tenant.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import { querySchema, type QueryInput } from "./query.dto.js";
import { QueryService } from "./query.service.js";

@Controller("query")
@UseGuards(ApiKeyGuard)
export class QueryController {
  constructor(private readonly query: QueryService) {}

  @Post()
  answer(
    @TenantId() tenantId: string,
    @Body(new ZodValidationPipe(querySchema)) body: QueryInput,
  ) {
    return this.query.answer(tenantId, body);
  }
}
