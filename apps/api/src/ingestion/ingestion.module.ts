import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";

import { INGESTION_QUEUE } from "../queue/queue.constants.js";
import { IngestionProcessor } from "./ingestion.processor.js";

@Module({
  imports: [BullModule.registerQueue({ name: INGESTION_QUEUE })],
  providers: [IngestionProcessor],
})
export class IngestionModule {}
