import { ClinicModule } from './apps/clinic/clinic.module';
/**
 * @fileoverview Main Application Root Module
 * @module app.module
 * @description
 * Integrates global infrastructure (Config, Throttling, Redis, Postgres, Health)
 * with the entire 37-module enterprise core platform foundation.
 *
 * Configures the global defense-in-depth pipeline:
 * - RequestContextMiddleware: Thread-local correlation & tenant tracking via AsyncLocalStorage.
 * - TokenAuthMiddleware: Bearer token parsing and cryptographic session validation.
 * - ThrottlerGuard: Multi-tiered rate-limiting defense against DoS / brute-force attacks.
 * - DefaultDenyAuthGuard: Zero-trust architecture - all routes fail closed unless explicitly @Public().
 * - RbacGuard: Fine-grained, tenant-scoped permission enforcement.
 * - GlobalExceptionFilter: Uniform error contracts masking internal stacks in production.
 * - TransformResponseInterceptor: Standardized enterprise JSON payload envelopes.
 */

// Elovira is an Enterprise Clinic Management System (CMS).
// Out-of-scope commerce, ERPNext, manufacturing, and logistics modules have been decommissioned.
// `regional` stays in scope: apps/clinic imports its service and types.


import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

import { appConfig } from './config/app.config';
import { validate } from './config/config.validation';

import { RequestContextMiddleware } from './common/context/request-context.middleware';
import { TokenAuthMiddleware } from './common/guards/token-auth.middleware';
import { DefaultDenyAuthGuard } from './common/guards/default-deny-auth.guard';
import { NetworkAccessGuard } from './common/guards/network-access.guard';
import { FastLockGuard } from './common/guards/fast-lock.guard';
import { RbacGuard } from './common/guards/rbac.guard';
import { TenantConsistencyGuard } from './common/guards/tenant-consistency.guard';
import { GlobalExceptionFilter } from './common/exceptions/global-exception.filter';
import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor';

import { RedisModule } from './infrastructure/redis/redis.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { HealthModule } from './infrastructure/health/health.module';

// In-scope modules for the Elovira Clinic Management System (Phase 1).
// Group A — Core platform (identity, tenancy, audit, infrastructure services).
import { IamModule } from './modules/iam/iam.module';
import { TenancyModule } from './modules/tenancy/tenancy.module';
import { AuditModule } from './modules/audit/audit.module';
import { EventsModule } from './modules/events/events.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { FilesModule } from './modules/files/files.module';
import { WebhooksModule } from './modules/webhooks/webhooks.module';
import { WorkflowsModule } from './modules/workflows/workflows.module';
import { SettingsModule } from './modules/settings/settings.module';
import { HierarchyModule } from './modules/hierarchy/hierarchy.module';
import { MetadataModule } from './modules/metadata/metadata.module';
import { PrimitivesModule } from './modules/primitives/primitives.module';
import { TeamsModule } from './modules/teams/teams.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { CollaborationModule } from './modules/collaboration/collaboration.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SchedulingModule } from './modules/scheduling/scheduling.module';
import { LocalizationModule } from './modules/localization/localization.module';
import { BrandingModule } from './modules/branding/branding.module';
import { SearchModule } from './modules/search/search.module';
import { ReferenceDataModule } from './modules/reference-data/reference-data.module';
import { MastersModule } from './modules/masters/masters.module';
import { DataExchangeModule } from './modules/data-exchange/data-exchange.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { NumberingModule } from './modules/numbering/numbering.module';
import { GovernanceModule } from './modules/governance/governance.module';
import { ConnectorsModule } from './modules/connectors/connectors.module';
import { BackupModule } from './modules/backup/backup.module';
import { PluginsModule } from './modules/plugins/plugins.module';
import { TrashModule } from './modules/trash/trash.module';
import { CommentsModule } from './modules/comments/comments.module';
import { MigrationsModule } from './modules/migrations/migrations.module';
import { HistoryModule } from './modules/history/history.module';
import { SecurityOpsModule } from './modules/security-ops/security-ops.module';
import { PreferencesModule } from './modules/preferences/preferences.module';
// Group B — Clinic dependency closure (services used directly by apps/clinic).
import { CatalogModule } from './modules/catalog/catalog.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { AccountingModule } from './modules/accounting/accounting.module';
import { RegionalModule } from './modules/regional/regional.module';




@Module({
  imports: [
    // Configuration & Environment Binding
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      validate,
    }),

    // Global Rate Limiting Defense (configurable via RATE_LIMIT_TTL and RATE_LIMIT_MAX)
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl: (configService.get<number>('app.throttler.ttl') || 60) * 1000,
          limit: configService.get<number>('app.throttler.limit') || 100,
        },
      ],
    }),

    // Foundation Infrastructure
    RedisModule,
    DatabaseModule,
    HealthModule,

    // Core Domain Modules (All 37 Modules Integrated)
    IamModule,
    TenancyModule,
    AuditModule,
    EventsModule,
    JobsModule,
    FilesModule,
    WebhooksModule,
    WorkflowsModule,
    SettingsModule,
    HierarchyModule,
    MetadataModule,
    PrimitivesModule,
    TeamsModule,
    TasksModule,
    CollaborationModule,
    NotificationsModule,
    SchedulingModule,
    LocalizationModule,
    BrandingModule,
    SearchModule,
    ReferenceDataModule,
    MastersModule,
    DataExchangeModule,
    ReportingModule,
    DocumentsModule,
    NumberingModule,
    GovernanceModule,
    ConnectorsModule,
    BackupModule,
    PluginsModule,
    TrashModule,
    CommentsModule,
    MigrationsModule,
    HistoryModule,
    SecurityOpsModule,
    PreferencesModule,

    // Clinic dependency closure (services imported directly by apps/clinic)
    CatalogModule,
    InventoryModule,
    AccountingModule,
    RegionalModule,

    // Enterprise Clinic Management System (CMS - 28 Modules)
    ClinicModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: DefaultDenyAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: NetworkAccessGuard,
    },
    {
      provide: APP_GUARD,
      useClass: FastLockGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RbacGuard,
    },
    {
      provide: APP_GUARD,
      useClass: TenantConsistencyGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformResponseInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestContextMiddleware, TokenAuthMiddleware)
      .forRoutes('*');
  }
}
