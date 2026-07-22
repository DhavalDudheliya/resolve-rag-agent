import { Module } from "@nestjs/common";

import { DbModule } from "./db/db.module.js";
import { DocumentsModule } from "./documents/documents.module.js";
import { HealthController } from "./health/health.controller.js";
import { IngestionModule } from "./ingestion/ingestion.module.js";
import { QueryModule } from "./query/query.module.js";
import { QueueModule } from "./queue/queue.module.js";

@Module({
  imports: [DbModule, QueueModule, DocumentsModule, IngestionModule, QueryModule],
  controllers: [HealthController],
})
export class AppModule {}
