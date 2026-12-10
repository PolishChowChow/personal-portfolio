import { ConsoleLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';

const isProd = process.env.NODE_ENV === 'production';

const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  logger: isProd
    ? new ConsoleLogger({ json: true, logLevels: ['log', 'warn', 'error', 'fatal'], redact: ['password', 'authorization'] })
    : undefined,
});

configureApp(app, { corsOrigins: process.env.CORS_ORIGINS });
app.set('trust proxy', 1); // za nginx (kontener client)
app.enableShutdownHooks();

const server = app.getHttpServer();
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
