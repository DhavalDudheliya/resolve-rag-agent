import { InjectQueue } from "@nestjs/bullmq";
import { Inject, Injectable } from "@nestjs/common";
import {
  documents,
  type Database,
  type DocumentStatus,
} from "@workspace/db";
import type { Queue } from "bullmq";
import { desc, eq } from "drizzle-orm";

import { DATABASE } from "../db/db.constants.js";
import type { IngestionJob } from "../ingestion/ingestion.types.js";
import { INGESTION_QUEUE } from "../queue/queue.constants.js";
import type { CreateDocumentInput } from "./documents.dto.js";

export interface DocumentSummary {
  id: string;
  name: string;
  status: DocumentStatus;
  createdAt: Date;
}

@Injectable()
export class DocumentsService {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    @InjectQueue(INGESTION_QUEUE)
    private readonly ingestionQueue: Queue<IngestionJob>,
  ) {}

  /** Create a document (status pending) and enqueue it for ingestion. */
  async create(
    tenantId: string,
    input: CreateDocumentInput,
  ): Promise<{ id: string; status: DocumentStatus }> {
    const [doc] = await this.db
      .insert(documents)
      .values({ tenantId, name: input.name, status: "pending" })
      .returning({ id: documents.id, status: documents.status });

    if (!doc) {
      throw new Error("Failed to create document");
    }

    await this.ingestionQueue.add("ingest", {
      documentId: doc.id,
      tenantId,
      content: input.content,
    });

    return doc;
  }

  /** List a tenant's documents, newest first. Scoped by tenantId. */
  async list(tenantId: string): Promise<DocumentSummary[]> {
    return this.db
      .select({
        id: documents.id,
        name: documents.name,
        status: documents.status,
        createdAt: documents.createdAt,
      })
      .from(documents)
      .where(eq(documents.tenantId, tenantId))
      .orderBy(desc(documents.createdAt));
  }
}
