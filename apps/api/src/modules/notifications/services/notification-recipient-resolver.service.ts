/**
 * @fileoverview Notification Recipient, RBAC/Branch Scope & PHI Sanitization Resolver
 * @module modules/notifications/services/notification-recipient-resolver.service
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { hasAnyPermission } from '../../../common/utils/permission-matcher';
import { buildPhiMinimizedSummary } from './notifications.mapper';

export interface ResolveRecipientsInput {
  tenantId: string;
  branchId?: string;
  actorId?: string;
  excludeActor?: boolean;
  explicitUserIds?: string[];
  practitionerIds?: string[];
  patientIds?: string[];
  roleCodesOrIds?: string[];
  requiredAnyPermissions?: string[];
}

@Injectable()
export class NotificationRecipientResolverService {
  private readonly logger = new Logger(NotificationRecipientResolverService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Resolves verified, active, branch-authorized recipient user IDs for a tenant event.
   */
  async resolveRecipients(input: ResolveRecipientsInput): Promise<string[]> {
    const candidates = new Set<string>();

    for (const uid of input.explicitUserIds || []) {
      if (uid && uid.trim()) candidates.add(uid.trim());
    }

    if (this.dbService?.getPool?.()) {
      for (const pracId of input.practitionerIds || []) {
        const mapped = await this.resolvePractitionerUserId(input.tenantId, pracId);
        if (mapped) candidates.add(mapped);
      }

      for (const patId of input.patientIds || []) {
        const mapped = await this.resolvePatientUserId(input.tenantId, patId);
        if (mapped) candidates.add(mapped);
      }

      if (input.roleCodesOrIds && input.roleCodesOrIds.length > 0) {
        const roleUsers = await this.findActiveUsersByRoles(
          input.tenantId,
          input.roleCodesOrIds,
          input.branchId,
        );
        roleUsers.forEach((u) => candidates.add(u));
      }
    }

    if (input.excludeActor !== false && input.actorId) {
      candidates.delete(input.actorId);
    }

    if (candidates.size === 0 || !this.dbService?.getPool?.()) {
      return Array.from(candidates);
    }

    const verified = await this.filterActiveAndAuthorizedUsers(
      input.tenantId,
      Array.from(candidates),
      input.branchId,
      input.requiredAnyPermissions,
    );
    return verified;
  }

  /**
   * Generates a deterministic cooldown bucket key so repeated triggers inside
   * `cooldownSeconds` coalesce to a single notification per recipient.
   */
  buildIdempotencyKey(eventKey: string, entityId: string, cooldownSeconds = 0): string {
    const safeEntity = entityId || 'global';
    if (!cooldownSeconds || cooldownSeconds <= 0) {
      return `${eventKey}:${safeEntity}`;
    }
    const bucket = Math.floor(Date.now() / (cooldownSeconds * 1000));
    return `${eventKey}:${safeEntity}:w${bucket}`;
  }

  /** Builds a healthcare-compliant preview with patient/record references only (no free-text PHI). */
  sanitizePreview(summary: string, patientRef?: string, recordRef?: string): string {
    return buildPhiMinimizedSummary({ summary, patientRef, recordRef });
  }

  private async resolvePractitionerUserId(tenantId: string, practitionerId: string): Promise<string | null> {
    if (!practitionerId || !this.dbService?.getPool?.()) return null;
    try {
      const res = await this.dbService.query<{ user_id: string | null; email: string | null }>(
        `SELECT p.user_id, p.email
         FROM cln_practitioners p
         WHERE p.tenant_id = $1 AND p.id = $2 AND p.is_active = true
         LIMIT 1`,
        [tenantId, practitionerId],
        tenantId,
      );
      const row = res.rows[0];
      if (row?.user_id) return String(row.user_id);
      if (row?.email) {
        const userRes = await this.dbService.query<{ id: string }>(
          `SELECT id FROM users WHERE tenant_id = $1 AND LOWER(email) = LOWER($2) AND status = 'active' LIMIT 1`,
          [tenantId, row.email],
          tenantId,
        );
        if (userRes.rows[0]) return String(userRes.rows[0].id);
      }
      // Also handle callers passing userId directly as practitionerId
      const direct = await this.dbService.query<{ id: string }>(
        `SELECT id FROM users WHERE tenant_id = $1 AND id = $2 AND status = 'active' LIMIT 1`,
        [tenantId, practitionerId],
        tenantId,
      );
      return direct.rows[0] ? String(direct.rows[0].id) : null;
    } catch {
      return null;
    }
  }

  private async resolvePatientUserId(tenantId: string, patientId: string): Promise<string | null> {
    if (!patientId || !this.dbService?.getPool?.()) return null;
    try {
      const res = await this.dbService.query<{ user_id: string | null }>(
        `SELECT user_id FROM cln_patients WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
        [tenantId, patientId],
        tenantId,
      );
      return res.rows[0]?.user_id ? String(res.rows[0].user_id) : null;
    } catch {
      return null;
    }
  }

  private async findActiveUsersByRoles(
    tenantId: string,
    roleCodesOrIds: string[],
    branchId?: string,
  ): Promise<string[]> {
    if (!this.dbService?.getPool?.() || roleCodesOrIds.length === 0) return [];
    const normalized = roleCodesOrIds.map((r) => r.toLowerCase());
    try {
      const res = await this.dbService.query<{ user_id: string }>(
        `SELECT DISTINCT u.id AS user_id
         FROM users u
         LEFT JOIN user_roles ur ON ur.tenant_id = u.tenant_id AND ur.user_id = u.id
         LEFT JOIN user_tenant_memberships utm ON utm.tenant_id = u.tenant_id AND utm.user_id = u.id AND utm.is_active = true
         LEFT JOIN iam_user_role_assignments iura
           ON iura.tenant_id = u.tenant_id AND iura.user_id = u.id
          AND (iura.valid_until IS NULL OR iura.valid_until > NOW())
         JOIN roles r
           ON r.tenant_id = u.tenant_id
          AND r.deleted_at IS NULL
          AND r.is_active = true
          AND r.id IN (ur.role_id, utm.role_id, iura.role_id)
         WHERE u.tenant_id = $1
           AND u.status = 'active'
           AND (
             LOWER(r.id) = ANY($2::text[])
             OR LOWER(COALESCE(r.code, '')) = ANY($2::text[])
             OR LOWER(r.name) = ANY($2::text[])
           )
           AND (
             $3::varchar IS NULL
             OR iura.branch_id IS NULL
             OR iura.branch_id = $3::varchar
             OR r.id IN ('role_superadmin', 'role_org_admin')
           )`,
        [tenantId, normalized, branchId || null],
        tenantId,
      );
      return res.rows.map((r) => String(r.user_id));
    } catch (err) {
      this.logger.warn(`[RecipientResolver] Role lookup warning: ${(err as Error).message}`);
      return [];
    }
  }

  private async filterActiveAndAuthorizedUsers(
    tenantId: string,
    userIds: string[],
    branchId?: string,
    requiredAnyPermissions?: string[],
  ): Promise<string[]> {
    if (!this.dbService?.getPool?.() || userIds.length === 0) return userIds;
    try {
      const res = await this.dbService.query<{
        id: string;
        metadata: Record<string, unknown> | null;
        role_ids: string[] | null;
        perms: string[] | null;
      }>(
        `SELECT u.id,
                u.metadata,
                ARRAY_REMOVE(ARRAY_AGG(DISTINCT r.id), NULL) AS role_ids,
                ARRAY_REMOVE(ARRAY_AGG(DISTINCT rp.permission), NULL) AS perms
         FROM users u
         LEFT JOIN user_roles ur ON ur.tenant_id = u.tenant_id AND ur.user_id = u.id
         LEFT JOIN user_tenant_memberships utm ON utm.tenant_id = u.tenant_id AND utm.user_id = u.id AND utm.is_active = true
         LEFT JOIN roles r ON r.tenant_id = u.tenant_id AND r.deleted_at IS NULL AND r.is_active = true AND r.id IN (ur.role_id, utm.role_id)
         LEFT JOIN role_permissions rp ON rp.tenant_id = u.tenant_id AND rp.role_id = r.id
         WHERE u.tenant_id = $1 AND u.status = 'active' AND u.id = ANY($2::varchar[])
         GROUP BY u.id, u.metadata`,
        [tenantId, userIds],
        tenantId,
      );

      return res.rows
        .filter((row) => {
          const roles = row.role_ids || [];
          const perms = row.perms || [];
          const isOrgWideAdmin = roles.includes('role_superadmin') || roles.includes('role_org_admin') || perms.includes('*');

          if (branchId && !isOrgWideAdmin) {
            const allowedBranches = Array.isArray(row.metadata?.allowedBranches)
              ? (row.metadata?.allowedBranches as string[])
              : [];
            if (allowedBranches.length > 0 && !allowedBranches.includes('*') && !allowedBranches.includes(branchId)) {
              return false;
            }
          }

          if (requiredAnyPermissions && requiredAnyPermissions.length > 0 && !isOrgWideAdmin) {
            return hasAnyPermission(perms, requiredAnyPermissions);
          }

          return true;
        })
        .map((row) => String(row.id));
    } catch {
      return userIds;
    }
  }
}
