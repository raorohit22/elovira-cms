/**
 * @fileoverview Application Entry Point & Platform Bootstrap
 * @module main
 * @description
 * Configures and initializes the NestJS enterprise HTTP server. Enforces enterprise baseline
 * defense-in-depth including:
 * 1. HTTP Security Headers via Helmet (HSTS, CSP, XSS protection, MIME sniffing prevention).
 * 2. Cross-Origin Resource Sharing (CORS) with origin whitelisting and credentials support.
 * 3. Global Input Sanitization & DTO Validation via Class-Validator.
 * 4. Graceful Shutdown Hooks (SIGTERM / SIGINT connection draining).
 * 5. Interactive OpenAPI (Swagger) Documentation generation at `/api/docs`.
 * 6. Process-level safety guards against unhandled promise rejections and uncaught exceptions.
 *
 * @enterprise-standard MNC Microservice Lifecycle & Production Readiness Standard
 */

import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { createValidationPipe } from './common/pipes/validation.pipe';
import { toExpressTrustProxySetting } from './common/utils/trusted-proxy-ip.helper';
import { TeleconsultationSignalingGateway } from './apps/clinic/modules/teleconsultation/teleconsultation-signaling.gateway';
import { NotificationRealtimeGateway } from './modules/notifications/gateways/notification-realtime.gateway';

/**
 * Bootstraps the NestJS application instance, binds global middleware,
 * mounts documentation engines, and begins listening on the configured TCP port.
 *
 * @returns Promise that resolves once the HTTP listener is successfully active.
 */
async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');

  // Process safety guards for production resilience
  process.on('unhandledRejection', (reason) => {
    logger.error(`[Process] Unhandled Promise Rejection: ${reason instanceof Error ? reason.stack : String(reason)}`);
  });

  process.on('uncaughtException', (error) => {
    logger.error(`[Process] Fatal Uncaught Exception: ${error.message}`, error.stack);
    process.exit(1);
  });

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  // Raise Express body-parser cap from default 100kb so base64 clinic logos, watermarks, and bulk export payloads succeed
  const bodyLimit = configService.get<string>('app.bodyLimit', '15mb');
  app.useBodyParser('json', { limit: bodyLimit });
  app.useBodyParser('urlencoded', { limit: bodyLimit, extended: true });

  // Configure verified Express proxy trust so req.ip and ThrottlerGuard defend against header spoofing
  const trustProxyRaw = configService.get<string>('app.trustProxy', 'false');
  app.set('trust proxy', toExpressTrustProxySetting(trustProxyRaw));

  // 1. Security Headers: Enforce HTTP header protections against common web vulnerabilities
  app.use(helmet());

  // 2. CORS Policy: Control resource accessibility from web clients and mobile applications
  const rawCorsOrigin = configService.get<string>('app.corsOrigin', '*');
  const corsOrigin = rawCorsOrigin && rawCorsOrigin.includes(',')
    ? rawCorsOrigin.split(',').map((origin) => origin.trim())
    : (rawCorsOrigin || '*');

  app.enableCors({
    origin: corsOrigin,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // 3. Global DTO Validation: Sanitize, strip unexpected payload properties, and validate incoming data
  app.useGlobalPipes(createValidationPipe());

  // 4. Graceful Shutdown: Handle Kubernetes/Docker orchestration termination signals (SIGINT/SIGTERM)
  app.enableShutdownHooks();

  // 5. OpenAPI / Swagger Documentation Engine
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Elovira Clinical Management System (CMS) API')
    .setDescription(
      'Enterprise Clinical Management System (CMS) API combining:\n' +
      '- Core Platform (IAM, RBAC, Multi-Tenancy, Audit Logging, Outbox, Job Queue, Workflows)\n' +
      '- Clinical Operations (Appointments, Encounters, SOAP Notes, Prescriptions, Telemedicine)\n' +
      '- Diagnostic Services (Laboratory Orders, Pathology, Specimen Tracking, Test Catalog)\n' +
      '- Pharmacy & Inventory (Formulary, Stock Management, Batch Expiry, Dispensing)\n' +
      '- Financial Accounting (Invoices, Payment Settlement, Double-Entry General Ledger)\n' +
      '- Human Resource Management (Staff Directory, Attendance, Leaves, Payroll)\n' +
      '- Patient & Doctor Portals (Self-Service Engagement, Clinical Workstations, Consents)'
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  // 6. Network Listener & Real-Time WebSocket Gateways Initialization
  app.get(TeleconsultationSignalingGateway).attachToHttpServer(app.getHttpServer());
  app.get(NotificationRealtimeGateway).attachToHttpServer(app.getHttpServer());
  const port = configService.get<number>('app.port', 3000);
  await app.listen(port);

  logger.log(`==========================================================`);
  logger.log(`  Enterprise Core Platform is running on port ${port}`);
  logger.log(`  Swagger documentation: http://localhost:${port}/api/docs`);
  logger.log(`  Health Liveness:       http://localhost:${port}/health/liveness`);
  logger.log(`  Health Readiness:      http://localhost:${port}/health/readiness`);
  logger.log(`==========================================================`);
}

bootstrap();
