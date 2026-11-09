import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AppLoggerService } from './platform/logging/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const logger = app.get(AppLoggerService);
  app.useLogger(logger);

  // Global API routing prefix
  app.setGlobalPrefix('api/v1');

  // Cross-Origin Resource Sharing (CORS)
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-correlation-id', 'x-tenant-id'],
  });

  // OpenAPI (Swagger) API documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Elovira Clinic Management System (CMS) API')
    .setDescription('Enterprise Modular Monolith REST API Documentation')
    .setVersion('1.0.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'x-tenant-id', in: 'header' }, 'tenant-header')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(
    `[BOOTSTRAP] Elovira CMS API operational on port ${port} (docs at /api/docs)`,
    'Bootstrap',
  );
}

bootstrap().catch((err) => {
  console.error('[FATAL] Bootstrap failure:', err);
  process.exit(1);
});
