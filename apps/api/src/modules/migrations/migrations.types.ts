/**
 * @fileoverview Data Migration & Synchronization Types (Module 34)
 * @module modules/migrations/migrations.types
 * @description
 * Defines data structures and checkpoint tracking for zero-downtime data migrations,
 * entity transformations, schema version upgrades, and remote synchronization states.
 *
 * @enterprise-standard MNC Enterprise Data Migration & Synchronization Architecture
 */

export type MigrationStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'rolled_back';

export interface MigrationStepDefinition {
  stepNumber: number;
  name: string;
  targetEntity: string;
  action: string; // e.g. 'addField', 'transformData', 'backfill'
}

export interface MigrationPlanRecord {
  id: string;
  name: string;
  version: number; // Monotonically increasing version counter
  steps: MigrationStepDefinition[];
  status: MigrationStatus;
  executedSteps: number;
  tenantId: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface SyncCheckpointRecord {
  id: string;
  remoteSource: string; // e.g. 'salesforce-crm', 'sap-erp'
  lastSyncTimestamp: Date;
  recordsSynced: number;
  cursor?: string;
  tenantId: string;
  updatedAt: Date;
}
