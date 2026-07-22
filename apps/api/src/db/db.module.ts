import { Global, Module } from "@nestjs/common";
import { createDb, type Database } from "@workspace/db";

import { loadEnv } from "../config/env.js";
import { DATABASE } from "./db.constants.js";

/**
 * Provides the shared Drizzle client app-wide. Global so feature modules can
 * inject DATABASE without re-importing DbModule everywhere.
 */
@Global()
@Module({
  providers: [
    {
      provide: DATABASE,
      useFactory: (): Database => createDb(loadEnv().DATABASE_URL),
    },
  ],
  exports: [DATABASE],
})
export class DbModule {}
