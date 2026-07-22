import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import { chunkText, embed } from "@workspace/core";
import { chunks, documents, type Database } from "@workspace/db";
import type { Job } from "bullmq";
import { and, eq } from "drizzle-orm";

import { DATABASE } from "../db/db.constants.js";
import { INGESTION_QUEUE } from "../queue/queue.constants.js";
import { ingestionJobSchema, type IngestionJob } from "./ingestion.types.js";

/**
 * In-process BullMQ worker: load -> chunk -> embed -> store. Every write is
 * scoped by tenantId. Document status transitions pending -> processing ->
 * ready | failed.
 */
@Processor(INGESTION_QUEUE)
export class IngestionProcessor extends WorkerHost {
  private readonly logger = new Logger(IngestionProcessor.name);

  constructor(@Inject(DATABASE) private readonly db: Database) {
    super();
  }

  async process(job: Job<IngestionJob>): Promise<void> {
    const { documentId, tenantId, content } = ingestionJobSchema.parse(job.data);

    const scope = and(
      eq(documents.id, documentId),
      eq(documents.tenantId, tenantId),
    );

    try {
      await this.db.update(documents).set({ status: "processing" }).where(scope);

      const textChunks = chunkText(content);

      if (textChunks.length > 0) {
        const vectors = await embed(textChunks.map((chunk) => chunk.content));
        await this.db.insert(chunks).values(
          textChunks.map((chunk, i) => ({
            tenantId,
            documentId,
            content: chunk.content,
            chunkIndex: chunk.index,
            embedding: vectors[i]!,
          })),
        );
      }

      await this.db.update(documents).set({ status: "ready" }).where(scope);
      this.logger.log(
        `Ingested document ${documentId} for tenant ${tenantId}: ${textChunks.length} chunks`,
      );
    } catch (error) {
      await this.db.update(documents).set({ status: "failed" }).where(scope);
      throw error;
    }
  }
}
