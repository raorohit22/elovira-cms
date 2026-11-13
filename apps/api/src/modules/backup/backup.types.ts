/**
 * @fileoverview Backup, Restore & Disaster Recovery Types (Module 30 - Gate 6 Hardened)
 * @module modules/backup/backup.types
 * @description
 * Defines data structures and status indicators for database snapshot cataloging,
 * SHA-256 integrity checksum verification, retention pruning, and non-destructive restore drills.
 *
 * @enterprise-standard MNC Enterprise Disaster Recovery & Business Continuity Standard
 */

export type BackupType = 'full' | 'incremental' | 'differential';
export type BackupStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'verified';

export interface BackupSnapshotRecord {
  id: string;
  name: string;
  type: BackupType;
  status: BackupStatus;
  sizeBytes: number;
  checksumSha256: string;
  destinationUrl: string;
  metadata?: Record<string, unknown>;
  tenantId: string;
  createdAt: Date;
  verifiedAt?: Date;
}

export interface RestoreSimulationResult {
  snapshotId: string;
  verified: boolean;
  simulatedDurationMs: number;
  tablesRestored?: number;
  scratchDatabase?: string;
  logs: string[];
}
