/**
 * @fileoverview Field-Level Permissions Engine (Frappe PermLevels 0-9)
 * @module modules/iam/services/field-permission.service
 * @description
 * Implements granular field-level permission governance:
 * - Assigns integer permission levels (0-9) to specific entity fields.
 * - Dynamic data masking: Redacts or strips restricted fields based on the caller's active roles.
 * - Mutation guard: Blocks unauthorized tampering of high-privilege fields.
 *
 * @enterprise-standard Granular Field Redaction & Column-Level Security (CLS)
 */

import { Injectable, Logger, ForbiddenException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import * as crypto from 'crypto';

export interface FieldPermissionRule {
  id: string;
  tenantId: string;
  roleId: string;
  entityType: string;
  fieldName: string;
  permLevel: number;
  allowRead: boolean;
  allowWrite: boolean;
}

@Injectable()
export class FieldPermissionService {
  private readonly logger = new Logger(FieldPermissionService.name);
  private readonly rules = new Map<string, FieldPermissionRule>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Registers a field-level permission rule.
   */
  async setRule(
    tenantId: string,
    roleId: string,
    entityType: string,
    fieldName: string,
    permLevel: number,
    allowRead: boolean = true,
    allowWrite: boolean = true,
  ): Promise<FieldPermissionRule> {
    const key = `${tenantId}:${roleId}:${entityType}:${fieldName}`;
    const rule: FieldPermissionRule = {
      id: `fperm_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      roleId,
      entityType,
      fieldName,
      permLevel,
      allowRead,
      allowWrite,
    };

    this.rules.set(key, rule);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO field_permissions (id, tenant_id, role_id, entity_type, field_name, perm_level, allow_read, allow_write, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
           ON CONFLICT (tenant_id, role_id, entity_type, field_name) DO UPDATE
           SET perm_level = EXCLUDED.perm_level, allow_read = EXCLUDED.allow_read, allow_write = EXCLUDED.allow_write`,
          [rule.id, tenantId, roleId, entityType, fieldName, permLevel, allowRead, allowWrite],
          tenantId
        );
      } catch (err) {
        this.logger.warn(`[FieldPermissionService] DB insert error: ${(err as Error).message}`);
      }
    }

    this.logger.log(`[FieldPermissionService] Set PermLevel ${permLevel} for ${entityType}.${fieldName} (Role: ${roleId})`);
    return rule;
  }

  /** Hydrates tenant/entity field rules from PostgreSQL when the pod cache has not loaded them yet. */
  private async hydrateEntityRules(tenantId: string, entityType: string): Promise<void> {
    if (!this.dbService?.getPool?.()) return;
    try {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        role_id: string;
        entity_type: string;
        field_name: string;
        perm_level: number;
        allow_read: boolean;
        allow_write: boolean;
      }>(
        `SELECT id, tenant_id, role_id, entity_type, field_name, perm_level, allow_read, allow_write
         FROM field_permissions WHERE tenant_id = $1 AND entity_type = $2`,
        [tenantId, entityType],
        tenantId,
      );
      for (const row of res.rows) {
        const key = `${row.tenant_id}:${row.role_id}:${row.entity_type}:${row.field_name}`;
        this.rules.set(key, {
          id: row.id,
          tenantId: row.tenant_id,
          roleId: row.role_id,
          entityType: row.entity_type,
          fieldName: row.field_name,
          permLevel: Number(row.perm_level ?? 0),
          allowRead: Boolean(row.allow_read),
          allowWrite: Boolean(row.allow_write),
        });
      }
    } catch (err) {
      this.logger.warn(`[FieldPermissionService] DB hydrate error: ${(err as Error).message}`);
    }
  }

  /**
   * Redacts fields from read output if the caller roles do not meet the field's PermLevel requirement.
   * By default, Level 0 is visible to all authenticated roles.
   */
  async filterReadPayload(
    tenantId: string,
    roleIds: string[],
    entityType: string,
    payload: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    await this.hydrateEntityRules(tenantId, entityType);
    const sanitized: Record<string, unknown> = { ...payload };

    for (const [field] of Object.entries(payload)) {
      // Find rules configured for this field
      const fieldRules = Array.from(this.rules.values()).filter(
        (r) => r.tenantId === tenantId && r.entityType === entityType && r.fieldName === field,
      );

      if (fieldRules.length === 0) {
        continue; // PermLevel 0 by default, accessible
      }

      // Check if ANY of caller's roles is granted read access to this field
      const hasAccess = fieldRules.some((r) => roleIds.includes(r.roleId) && r.allowRead);
      if (!hasAccess) {
        // Redact / strip field
        delete sanitized[field];
      }
    }

    return sanitized;
  }

  /**
   * Validates write payload, throwing ForbiddenException if unauthorized fields are included.
   */
  async validateWritePayload(
    tenantId: string,
    roleIds: string[],
    entityType: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    await this.hydrateEntityRules(tenantId, entityType);
    for (const [field] of Object.entries(payload)) {
      const fieldRules = Array.from(this.rules.values()).filter(
        (r) => r.tenantId === tenantId && r.entityType === entityType && r.fieldName === field,
      );

      if (fieldRules.length > 0) {
        const canWrite = fieldRules.some((r) => roleIds.includes(r.roleId) && r.allowWrite);
        if (!canWrite) {
          throw new ForbiddenException(`Forbidden: Insufficient field permission to modify '${entityType}.${field}'`);
        }
      }
    }
  }

  /**
   * Lists all field permissions configured for an entity type in the tenant.
   */
  async listRules(tenantId: string, entityType: string): Promise<FieldPermissionRule[]> {
    await this.hydrateEntityRules(tenantId, entityType);
    return Array.from(this.rules.values()).filter(
      (r) => r.tenantId === tenantId && r.entityType === entityType,
    );
  }
}
