/**
 * @fileoverview Record History, Revision Comparison & Rollback Service (Module 35)
 * @module modules/history/history.service
 * @description
 * High-precision temporal record versioning and diff engine:
 * - Immutable revision history snapshot logging
 * - Side-by-side field differential evaluation between any two revisions
 * - Reversion/rollback of entity state back to any prior milestone revision
 * - Multi-tenant strict isolation with audit tracking
 *
 * @enterprise-standard MNC Enterprise Record Versioning & Audit History Standard
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import { EntityRevisionRecord, RevisionFieldDiff } from './history.types';
import { CreateRevisionDto } from './dtos/create-revision.dto';

@Injectable()
export class HistoryService {
  private readonly logger = new Logger(HistoryService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // tenantId:entityType:entityId -> EntityRevisionRecord[]
  private readonly revisions = new Map<string, EntityRevisionRecord[]>();

  /**
   * Captures an immutable point-in-time snapshot of an entity state.
   *
   * @param tenantId - Calling tenant domain scope.
   * @param changedBy - Authenticated user initiating revision.
   * @param dto - Entity identifiers and full state payload.
   */
  async recordSnapshot(
    tenantId: string,
    changedBy: string,
    dto: CreateRevisionDto,
  ): Promise<EntityRevisionRecord> {
    const key = `${tenantId}:${dto.entityType}:${dto.entityId}`;
    const history = this.revisions.get(key) || [];

    const nextRevNum = history.length + 1;

    const revision: EntityRevisionRecord = {
      id: `rev_${crypto.randomBytes(8).toString('hex')}`,
      entityType: dto.entityType,
      entityId: dto.entityId,
      revisionNumber: nextRevNum,
      snapshot: dto.snapshot,
      changedBy,
      changeReason: dto.changeReason,
      tenantId,
      createdAt: new Date(),
    };

    history.push(revision);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO entity_revisions (id, entity_type, entity_id, revision_number, snapshot, changed_by, change_reason, tenant_id, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (id) DO NOTHING`,
          [revision.id, revision.entityType, revision.entityId, revision.revisionNumber, JSON.stringify(revision.snapshot), revision.changedBy, revision.changeReason || null, tenantId, revision.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HistoryService] DB revision write error: ${(err as Error).message}`);
      }
    }
    this.revisions.set(key, history);

    this.logger.log(`[HistoryService] Recorded revision #${revision.revisionNumber} for ${dto.entityType}:${dto.entityId} by ${changedBy}`);
    return revision;
  }

  /**
   * Retrieves all historical revisions recorded for an entity.
   */
  async getRevisions(
    tenantId: string,
    entityType: string,
    entityId: string,
  ): Promise<EntityRevisionRecord[]> {
    const key = `${tenantId}:${entityType}:${entityId}`;
    return this.revisions.get(key) || [];
  }

  /**
   * Computes a structural field-by-field diff between two revision numbers.
   *
   * @param tenantId - Tenant scope.
   * @param entityType - Entity classification.
   * @param entityId - Target entity ID.
   * @param revA - Earlier revision number.
   * @param revB - Later revision number.
   */
  async compareRevisions(
    tenantId: string,
    entityType: string,
    entityId: string,
    revA: number,
    revB: number,
  ): Promise<RevisionFieldDiff[]> {
    const key = `${tenantId}:${entityType}:${entityId}`;
    const history = this.revisions.get(key) || [];

    const snapshotA = history.find((r) => r.revisionNumber === revA)?.snapshot;
    const snapshotB = history.find((r) => r.revisionNumber === revB)?.snapshot;

    if (!snapshotA || !snapshotB) {
      throw new NotFoundException(`One or both revisions (${revA}, ${revB}) not found for ${entityType}:${entityId}`);
    }

    const diffs: RevisionFieldDiff[] = [];
    const allKeys = new Set([...Object.keys(snapshotA), ...Object.keys(snapshotB)]);

    for (const field of allKeys) {
      const valA = snapshotA[field];
      const valB = snapshotB[field];

      if (JSON.stringify(valA) !== JSON.stringify(valB)) {
        diffs.push({
          field,
          oldValue: valA,
          newValue: valB,
        });
      }
    }

    return diffs;
  }

  /**
   * Reverts an entity back to a prior snapshot state, recording the rollback as a new revision.
   */
  async rollbackToRevision(
    tenantId: string,
    entityType: string,
    entityId: string,
    targetRevisionNumber: number,
    rolledBackBy: string,
  ): Promise<EntityRevisionRecord> {
    const key = `${tenantId}:${entityType}:${entityId}`;
    const history = this.revisions.get(key) || [];

    const targetRev = history.find((r) => r.revisionNumber === targetRevisionNumber);
    if (!targetRev) {
      throw new NotFoundException(`Target revision #${targetRevisionNumber} not found for ${entityType}:${entityId}`);
    }

    // Rollback creates a new revision with targetRev snapshot
    return this.recordSnapshot(tenantId, rolledBackBy, {
      entityType,
      entityId,
      snapshot: targetRev.snapshot,
      changeReason: `Rolled back to revision #${targetRevisionNumber}`,
    });
  }
}
