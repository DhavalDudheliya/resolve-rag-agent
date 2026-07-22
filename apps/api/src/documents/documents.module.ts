import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";

import { ApiKeyGuard } from "../auth/auth.guard.js";
import { INGESTION_QUEUE } from "../queue/queue.constants.js";
import { DocumentsController } from "./documents.controller.js";
import { DocumentsService } from "./documents.service.js";

@Module({
  imports: [BullModule.registerQueue({ name: INGESTION_QUEUE })],
  controllers: [DocumentsController],
  providers: [DocumentsService, ApiKeyGuard],
})
export class DocumentsModule {}
