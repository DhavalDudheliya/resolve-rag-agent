import { BullModule } from "@nestjs/bullmq";
import { Global, Module } from "@nestjs/common";
import { Redis } from "ioredis";

import { loadEnv } from "../config/env.js";

/**
 * Root BullMQ configuration (the shared Redis connection). Imported once in
 * AppModule. Feature modules register the specific queues they use via
 * BullModule.registerQueue and the worker runs in-process (IngestionProcessor).
 */
@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: () => ({
        // maxRetriesPerRequest: null is required by BullMQ for blocking commands.
        connection: new Redis(loadEnv().REDIS_URL, {
          maxRetriesPerRequest: null,
        }),
      }),
    }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
