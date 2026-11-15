/**
 * @fileoverview OpenAPI Specification Exporter
 * @description
 * Standalone utility script that boots the NestJS application context (without opening network ports),
 * builds the OpenAPI 3.0 Swagger document, and persists the raw specification to docs/openapi.json.
 * Enables automated client SDK generation (e.g. openapi-generator, orval, swagger-codegen) in CI/CD pipelines.
 *
 * @enterprise-standard API-First Specification & Automated SDK Pipeline Standard
 */

import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from '../src/app.module';

async function exportOpenApi(): Promise<void> {
  console.log('[OpenAPI Exporter] Initializing NestJS application context...');

  // Create NestJS application instance without starting HTTP listener
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });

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

  console.log('[OpenAPI Exporter] Generating Swagger document schema...');
  const document = SwaggerModule.createDocument(app, swaggerConfig);

  const outputPath = path.join(__dirname, '../docs/openapi.json');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  fs.writeFileSync(outputPath, JSON.stringify(document, null, 2), 'utf8');
  console.log(`[OpenAPI Exporter] Successfully exported OpenAPI 3.0 spec to: ${outputPath}`);

  await app.close();
  process.exit(0);
}

exportOpenApi().catch((err) => {
  console.error('[OpenAPI Exporter] Failed to export OpenAPI specification:', err);
  process.exit(1);
});
