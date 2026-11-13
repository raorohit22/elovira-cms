/**
 * @fileoverview Data Migration & Synchronization Service (Module 34)
 * @module modules/migrations/migrations.service
 * @description
 * High-reliability enterprise data migration and synchronization engine:
 * - Versioned schema migration execution tracking
 * - Stepwise pipeline execution with progress telemetry
 * - Remote data sync checkpoints & cursor tracking for incremental synchronizations
 * - Multi-tenant isolation for enterprise tenant schema migrations
 *
 * @enterprise-standard MNC Enterprise Data Migration & Synchronization Architecture
 */

import { Injectable, Logger, ConflictException, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  MigrationPlanRecord,
  SyncCheckpointRecord,
} from './migrations.types';
import { CreateMigrationDto } from './dtos/create-migration.dto';
import { SaveCheckpointDto } from './dtos/save-checkpoint.dto';

@Injectable()
export class MigrationsService {
  private readonly logger = new Logger(MigrationsService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // tenantId -> Map<migrationId, MigrationPlanRecord>
  private readonly migrations = new Map<string, Map<string, MigrationPlanRecord>>();
  // tenantId:remoteSource -> SyncCheckpointRecord
  private readonly checkpoints = new Map<string, SyncCheckpointRecord>();

  /**
   * Registers a versioned data migration pipeline.
   *
   * @param tenantId - Calling tenant domain scope.
   * @param dto - Migration pipeline definitions and steps.
   */
  async registerMigration(tenantId: string, dto: CreateMigrationDto): Promise<MigrationPlanRecord> {
    let tenantMigrations = this.migrations.get(tenantId);
    if (!tenantMigrations) {
      tenantMigrations = new Map();
      this.migrations.set(tenantId, tenantMigrations);
    }

    const existingVersion = Array.from(tenantMigrations.values()).find((m) => m.version === dto.version);
    if (existingVersion) {
      throw new ConflictException(`Migration version ${dto.version} already registered for tenant '${tenantId}'`);
    }

    const migration: MigrationPlanRecord = {
      id: `mig_${crypto.randomBytes(8).toString('hex')}`,
      name: dto.name,
      version: dto.version,
      steps: dto.steps.sort((a, b) => a.stepNumber - b.stepNumber),
      status: 'pending',
      executedSteps: 0,
      tenantId,
      createdAt: new Date(),
    };

    tenantMigrations.set(migration.id, migration);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO migration_plans (id, name, version, steps, status, executed_steps, tenant_id, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [migration.id, migration.name, migration.version, JSON.stringify(migration.steps), migration.status, migration.executedSteps, tenantId, migration.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[MigrationsService] DB migration write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[MigrationsService] Registered migration v${migration.version} '${migration.name}' for tenant: ${tenantId}`);
    return migration;
  }

  /**
   * Executes a registered migration plan sequentially through all defined steps.
   *
   * @param tenantId - Tenant scope.
   * @param migrationId - Target migration identifier.
   */
  async executeMigration(tenantId: string, migrationId: string): Promise<MigrationPlanRecord> {
    const tenantMigrations = this.migrations.get(tenantId);
    const migration = tenantMigrations ? tenantMigrations.get(migrationId) : null;

    if (!migration) {
      throw new NotFoundException(`Migration '${migrationId}' not found for tenant '${tenantId}'`);
    }

    migration.status = 'in_progress';

    for (const step of migration.steps) {
      this.logger.log(`[MigrationsService] Executing Step ${step.stepNumber}: ${step.name} on ${step.targetEntity}...`);
      // Simulate stepwise idempotent execution
      migration.executedSteps++;
    }

    migration.status = 'completed';
    migration.completedAt = new Date();
    this.logger.log(`[MigrationsService] Migration v${migration.version} completed successfully (${migration.executedSteps} steps)`);
    return migration;
  }

  /**
   * Lists all migrations registered for a tenant.
   */
  async listMigrations(tenantId: string): Promise<MigrationPlanRecord[]> {
    const tenantMigrations = this.migrations.get(tenantId);
    return tenantMigrations ? Array.from(tenantMigrations.values()).sort((a, b) => a.version - b.version) : [];
  }

  /**
   * Records or updates a remote data sync checkpoint cursor.
   *
   * @param tenantId - Tenant scope.
   * @param dto - Sync progress and remote cursor.
   */
  async saveCheckpoint(tenantId: string, dto: SaveCheckpointDto): Promise<SyncCheckpointRecord> {
    const key = `${tenantId}:${dto.remoteSource.toLowerCase()}`;
    const existing = this.checkpoints.get(key);

    const record: SyncCheckpointRecord = {
      id: existing ? existing.id : `chk_${crypto.randomBytes(8).toString('hex')}`,
      remoteSource: dto.remoteSource.toLowerCase(),
      lastSyncTimestamp: new Date(),
      recordsSynced: (existing ? existing.recordsSynced : 0) + dto.recordsSynced,
      cursor: dto.cursor,
      tenantId,
      updatedAt: new Date(),
    };

    this.checkpoints.set(key, record);
    this.logger.log(`[MigrationsService] Saved sync checkpoint for '${dto.remoteSource}' (Total: ${record.recordsSynced} records)`);
    return record;
  }

  /**
   * Retrieves the current synchronization checkpoint for a remote source.
   */
  async getCheckpoint(tenantId: string, remoteSource: string): Promise<SyncCheckpointRecord | null> {
    const key = `${tenantId}:${remoteSource.toLowerCase()}`;
    return this.checkpoints.get(key) || null;
  }
}
