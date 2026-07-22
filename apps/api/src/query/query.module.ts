import { Module } from "@nestjs/common";

import { ApiKeyGuard } from "../auth/auth.guard.js";
import { QueryController } from "./query.controller.js";
import { QueryService } from "./query.service.js";

@Module({
  controllers: [QueryController],
  providers: [QueryService, ApiKeyGuard],
})
export class QueryModule {}
