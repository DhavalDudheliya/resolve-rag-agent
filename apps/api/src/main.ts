import "reflect-metadata";

import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module.js";
import { loadEnv } from "./config/env.js";

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("v1");
  await app.listen(env.PORT);
  new Logger("Bootstrap").log(`API listening on http://localhost:${env.PORT}/v1`);
}

void bootstrap();
