import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";

import { ApiKeyGuard } from "../auth/auth.guard.js";
import { TenantId } from "../auth/tenant.decorator.js";
import { ZodValidationPipe } from "../common/zod-validation.pipe.js";
import {
  createDocumentSchema,
  type CreateDocumentInput,
} from "./documents.dto.js";
import { DocumentsService } from "./documents.service.js";

@Controller("documents")
@UseGuards(ApiKeyGuard)
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Post()
  create(
    @TenantId() tenantId: string,
    @Body(new ZodValidationPipe(createDocumentSchema))
    body: CreateDocumentInput,
  ) {
    return this.documents.create(tenantId, body);
  }

  @Get()
  list(@TenantId() tenantId: string) {
    return this.documents.list(tenantId);
  }
}
