/**
 * @fileoverview Context-Scoped Assignments, Overrides, Delegations, ReBAC & ABAC Service
 * @module modules/iam/services/access-governance.service
 */

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { assertCallerCanAssignPermissions } from './iam-security.helpers';
import { resolveTenantRoleIds } from './user-management.helpers';
import { IamService } from '../iam.service';
import { AuthorizationEngineService } from './authorization-engine.service';
import { matchesPermissionPattern } from '../../../common/utils/permission-matcher';
import {
  AbacConditionExpr,
  DataScope,
  PolicyEffect,
  ScopedRoleAssignmentRecord,
} from '../types/authorization.types';

@Injectable()
export class AccessGovernanceService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly authzEngine: AuthorizationEngineService,
    @Optional() private readonly iamService?: IamService,
  ) {}

  async logAuthzEvent(
    tenantId: string,
    actorUserId: string | undefined,
    eventType: string,
    payload: {
      targetType?: string;
      targetId?: string;
      permission?: string;
      decision?: string;
      reason?: string;
      branchId?: string;
      context?: Record<string, unknown>;
    },
  ): Promise<void> {
    await this.dbService.query(
      `INSERT INTO iam_authorization_audit_logs
         (id, tenant_id, actor_user_id, event_type, target_type, target_id, permission, decision, reason, branch_id, context_json)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)`,
      [
        `authlog_${uuidv4().replace(/-/g, '').slice(0, 14)}`,
        tenantId,
        actorUserId || null,
        eventType,
        payload.targetType || null,
        payload.targetId || null,
        payload.permission || null,
        payload.decision || null,
        payload.reason || null,
        payload.branchId || null,
        JSON.stringify(payload.context || {}),
      ],
      tenantId,
    ).catch(() => undefined);
  }

  async listAuditLogs(tenantId: string, limit = 100) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT l.*, TRIM(au.first_name || ' ' || au.last_name) AS actor_name, au.email AS actor_email,
              tr.name AS target_role_name,
              TRIM(tu.first_name || ' ' || tu.last_name) AS target_user_name,
              tu.email AS target_user_email
       FROM iam_authorization_audit_logs l
       LEFT JOIN users au ON au.id = l.actor_user_id
       LEFT JOIN roles tr ON l.target_type = 'ROLE' AND tr.id = l.target_id AND tr.deleted_at IS NULL
       LEFT JOIN users tu ON l.target_type = 'USER' AND tu.id = l.target_id
       WHERE l.tenant_id = $1
       ORDER BY l.created_at DESC
       LIMIT $2`,
      [tenantId, Math.min(250, Math.max(1, limit))],
      tenantId,
    );
    return res.rows;
  }

  /** Returns context-scoped role assignments for a user (including branch/dept/validity). */
  async getUserAssignments(tenantId: string, userId: string): Promise<ScopedRoleAssignmentRecord[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT a.*, r.name AS role_name, b.name AS branch_name, d.department_name
       FROM iam_user_role_assignments a
       JOIN roles r ON r.id = a.role_id AND r.deleted_at IS NULL
       LEFT JOIN cln_branches b ON b.id = a.branch_id
       LEFT JOIN hr_departments d ON d.id = a.department_id
       WHERE a.tenant_id = $1 AND a.user_id = $2
       ORDER BY a.created_at ASC`,
      [tenantId, userId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      tenantId: String(r.tenant_id),
      userId: String(r.user_id),
      roleId: String(r.role_id),
      roleName: String(r.role_name || r.role_id),
      branchId: r.branch_id ? String(r.branch_id) : null,
      branchName: r.branch_name ? String(r.branch_name) : null,
      departmentId: r.department_id ? String(r.department_id) : null,
      departmentName: r.department_name ? String(r.department_name) : null,
      validFrom: String(r.valid_from),
      validUntil: r.valid_until ? String(r.valid_until) : null,
      isActive: Boolean(r.is_active),
      assignedBy: r.assigned_by ? String(r.assigned_by) : undefined,
      reason: r.reason ? String(r.reason) : undefined,
    }));
  }

  /** Replaces context-scoped role assignments cleanly and mirrors legacy membership tables. */
  async setUserAssignments(
    tenantId: string,
    userId: string,
    assignments: Array<{
      roleId: string;
      branchId?: string | null;
      departmentId?: string | null;
      validFrom?: string;
      validUntil?: string | null;
      reason?: string;
    }>,
    actor: AuthenticatedUser,
  ) {
    if (!assignments.length) {
      throw new BadRequestException('At least one role assignment is required');
    }
    const roleIds = await resolveTenantRoleIds(
      this.dbService,
      tenantId,
      assignments.map((a) => a.roleId),
      Boolean(actor.isSuperAdmin),
      actor,
    );

    await this.dbService.transaction(async (client) => {
      await client.query(`DELETE FROM iam_user_role_assignments WHERE tenant_id = $1 AND user_id = $2`, [tenantId, userId]);
      await client.query(`DELETE FROM user_roles WHERE tenant_id = $1 AND user_id = $2`, [tenantId, userId]);
      await client.query(`DELETE FROM user_tenant_memberships WHERE tenant_id = $1 AND user_id = $2`, [tenantId, userId]);

      for (let i = 0; i < assignments.length; i += 1) {
        const item = assignments[i];
        const rid = roleIds[Math.min(i, roleIds.length - 1)] || item.roleId;
        await client.query(
          `INSERT INTO iam_user_role_assignments
             (id, tenant_id, user_id, role_id, branch_id, department_id, valid_from, valid_until, is_active, assigned_by, reason)
           VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7::timestamptz, NOW()), $8::timestamptz, true, $9, $10)
           ON CONFLICT DO NOTHING`,
          [
            `ura_${uuidv4().replace(/-/g, '').slice(0, 14)}`,
            tenantId,
            userId,
            rid,
            item.branchId || null,
            item.departmentId || null,
            item.validFrom || null,
            item.validUntil || null,
            actor.id,
            item.reason || 'Administrative role assignment',
          ],
        );
        await client.query(
          `INSERT INTO user_roles (user_id, role_id, tenant_id) VALUES ($1, $2, $3) ON CONFLICT (user_id, role_id) DO NOTHING`,
          [userId, rid, tenantId],
        );
        await client.query(
          `INSERT INTO user_tenant_memberships (id, user_id, tenant_id, role_id, is_default, is_active)
           VALUES ($1, $2, $3, $4, $5, true) ON CONFLICT (user_id, tenant_id, role_id) DO NOTHING`,
          [`utm_${uuidv4().replace(/-/g, '').slice(0, 14)}`, userId, tenantId, rid, i === 0],
        );
      }
    }, tenantId);

    await this.iamService?.invalidateTenantPermissions(tenantId, userId);
    await this.logAuthzEvent(tenantId, actor.id, 'ROLE_ASSIGNMENTS_UPDATED', {
      targetType: 'USER',
      targetId: userId,
      context: { assignmentsCount: assignments.length },
    });
    return this.getUserAssignments(tenantId, userId);
  }

  async listOverrides(tenantId: string, userId?: string) {
    const params: unknown[] = [tenantId];
    const clause = userId ? ` AND user_id = $2` : '';
    if (userId) params.push(userId);
    const res = await this.dbService.query(
      `SELECT * FROM iam_user_permission_overrides WHERE tenant_id = $1${clause} ORDER BY created_at DESC`,
      params,
      tenantId,
    );
    return res.rows;
  }

  async createOverride(
    tenantId: string,
    payload: {
      userId: string;
      permission: string;
      effect: PolicyEffect;
      dataScope?: DataScope;
      branchId?: string | null;
      departmentId?: string | null;
      validUntil?: string | null;
      reason: string;
    },
    actor: AuthenticatedUser,
  ) {
    if (payload.effect === 'ALLOW') {
      assertCallerCanAssignPermissions(actor, [payload.permission]);
    } else if (!actor.isSuperAdmin && payload.permission === '*') {
      throw new ForbiddenException('Cannot place wildcard deny rule as tenant administrator');
    }

    const id = `ov_${uuidv4().replace(/-/g, '').slice(0, 14)}`;
    await this.dbService.query(
      `INSERT INTO iam_user_permission_overrides
         (id, tenant_id, user_id, permission, effect, data_scope, branch_id, department_id, valid_until, reason, granted_by, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz, $10, $11, true)`,
      [
        id,
        tenantId,
        payload.userId,
        payload.permission,
        payload.effect,
        payload.dataScope || 'TENANT',
        payload.branchId || null,
        payload.departmentId || null,
        payload.validUntil || null,
        payload.reason,
        actor.id,
      ],
      tenantId,
    );
    await this.iamService?.invalidateTenantPermissions(tenantId, payload.userId);
    await this.logAuthzEvent(tenantId, actor.id, 'OVERRIDE_CREATED', {
      targetType: 'USER',
      targetId: payload.userId,
      permission: payload.permission,
      decision: payload.effect,
      reason: payload.reason,
    });
    return { id, ...payload };
  }

  async deleteOverride(tenantId: string, overrideId: string, actor: AuthenticatedUser) {
    const existing = await this.dbService.query<{ user_id: string; permission: string }>(
      `SELECT user_id, permission FROM iam_user_permission_overrides WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, overrideId],
      tenantId,
    );
    if (!existing.rows[0]) throw new NotFoundException(`Override '${overrideId}' not found`);
    await this.dbService.query(
      `DELETE FROM iam_user_permission_overrides WHERE tenant_id = $1 AND id = $2`,
      [tenantId, overrideId],
      tenantId,
    );
    await this.iamService?.invalidateTenantPermissions(tenantId, existing.rows[0].user_id);
    await this.logAuthzEvent(tenantId, actor.id, 'OVERRIDE_REMOVED', {
      targetType: 'USER',
      targetId: existing.rows[0].user_id,
      permission: existing.rows[0].permission,
    });
    return { deleted: true, id: overrideId };
  }

  async listDelegations(tenantId: string, userId?: string) {
    const params: unknown[] = [tenantId];
    const clause = userId ? ` AND (delegator_user_id = $2 OR delegatee_user_id = $2)` : '';
    if (userId) params.push(userId);
    const res = await this.dbService.query(
      `SELECT d.*, du.email AS delegator_email, eu.email AS delegatee_email
       FROM iam_permission_delegations d
       LEFT JOIN users du ON du.id = d.delegator_user_id
       LEFT JOIN users eu ON eu.id = d.delegatee_user_id
       WHERE d.tenant_id = $1${clause} ORDER BY d.created_at DESC`,
      params,
      tenantId,
    );
    return res.rows;
  }

  /** Creates a temporary permission delegation verifying delegator actually owns every delegated permission. */
  async createDelegation(
    tenantId: string,
    payload: {
      delegateeUserId: string;
      permissions: string[];
      branchId?: string | null;
      validUntil: string;
      reason: string;
    },
    actor: AuthenticatedUser,
  ) {
    if (actor.id === payload.delegateeUserId) {
      throw new BadRequestException('Cannot delegate permissions to yourself');
    }
    const profile = await this.authzEngine.resolveEffectiveProfile(actor.id, tenantId, payload.branchId || undefined);
    if (!actor.isSuperAdmin) {
      for (const perm of payload.permissions) {
        if (perm === '*' || perm.startsWith('tenancy:') || perm.startsWith('platform.')) {
          throw new ForbiddenException(`Cannot delegate restricted platform permission '${perm}'`);
        }
        if (!matchesPermissionPattern(profile.effectivePermissions, perm)) {
          throw new ForbiddenException(`Cannot delegate permission '${perm}' that you do not currently hold`);
        }
      }
    }

    const id = `del_${uuidv4().replace(/-/g, '').slice(0, 14)}`;
    await this.dbService.query(
      `INSERT INTO iam_permission_delegations
         (id, tenant_id, delegator_user_id, delegatee_user_id, permissions, branch_id, valid_until, reason)
       VALUES ($1, $2, $3, $4, $5, $6, $7::timestamptz, $8)`,
      [id, tenantId, actor.id, payload.delegateeUserId, payload.permissions, payload.branchId || null, payload.validUntil, payload.reason],
      tenantId,
    );
    await this.iamService?.invalidateTenantPermissions(tenantId, payload.delegateeUserId);
    await this.logAuthzEvent(tenantId, actor.id, 'DELEGATION_CREATED', {
      targetType: 'USER',
      targetId: payload.delegateeUserId,
      reason: payload.reason,
      context: { permissions: payload.permissions, validUntil: payload.validUntil },
    });
    return { id, ...payload };
  }

  async revokeDelegation(tenantId: string, delegationId: string, actor: AuthenticatedUser) {
    const res = await this.dbService.query<{ delegator_user_id: string; delegatee_user_id: string }>(
      `SELECT delegator_user_id, delegatee_user_id FROM iam_permission_delegations WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, delegationId],
      tenantId,
    );
    const row = res.rows[0];
    if (!row) throw new NotFoundException(`Delegation '${delegationId}' not found`);
    if (!actor.isSuperAdmin && row.delegator_user_id !== actor.id && !matchesPermissionPattern(actor.permissions, 'iam.permission.manage')) {
      throw new ForbiddenException('Access denied: only the delegator or IAM administrator may revoke this delegation');
    }
    await this.dbService.query(
      `UPDATE iam_permission_delegations SET revoked_at = NOW(), revoked_by = $1 WHERE tenant_id = $2 AND id = $3`,
      [actor.id, tenantId, delegationId],
      tenantId,
    );
    await this.iamService?.invalidateTenantPermissions(tenantId, row.delegatee_user_id);
    await this.logAuthzEvent(tenantId, actor.id, 'DELEGATION_REVOKED', {
      targetType: 'DELEGATION',
      targetId: delegationId,
    });
    return { revoked: true, id: delegationId };
  }

  async listRelationships(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT rel.*,
              NULLIF(TRIM(su.first_name || ' ' || su.last_name), '') AS subject_name,
              su.email AS subject_email,
              NULLIF(TRIM(pat.first_name || ' ' || pat.last_name), '') AS resource_name
       FROM iam_resource_relationships rel
       LEFT JOIN users su ON su.id = rel.subject_id
       LEFT JOIN cln_patients pat ON pat.id = rel.resource_id AND rel.resource_type = 'PATIENT'
       WHERE rel.tenant_id = $1 ORDER BY rel.created_at DESC LIMIT 200`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      ...r,
      subjectName: r.subject_name ? String(r.subject_name) : (r.subject_email ? String(r.subject_email) : undefined),
      resourceName: r.resource_name ? String(r.resource_name) : undefined,
    }));
  }

  async upsertRelationship(
    tenantId: string,
    dto: { subjectType: 'USER' | 'PRACTITIONER' | 'DEPARTMENT'; subjectId: string; relation: string; resourceType: string; resourceId: string; validUntil?: string },
    actor: AuthenticatedUser,
  ) {
    const id = `rel_${uuidv4().replace(/-/g, '').slice(0, 14)}`;
    await this.dbService.query(
      `INSERT INTO iam_resource_relationships (id, tenant_id, subject_type, subject_id, relation, resource_type, resource_id, valid_until, is_active, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::timestamptz, true, $9)
       ON CONFLICT (tenant_id, subject_type, subject_id, relation, resource_type, resource_id)
       DO UPDATE SET is_active = true, valid_until = EXCLUDED.valid_until`,
      [id, tenantId, dto.subjectType, dto.subjectId, dto.relation, dto.resourceType, dto.resourceId, dto.validUntil || null, actor.id],
      tenantId,
    );
    return { id, ...dto };
  }

  async deleteRelationship(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM iam_resource_relationships WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listAbacPolicies(tenantId: string) {
    const res = await this.dbService.query(`SELECT * FROM iam_abac_policies WHERE tenant_id = $1 ORDER BY priority ASC`, [tenantId], tenantId);
    return res.rows;
  }

  async upsertAbacPolicy(
    tenantId: string,
    dto: { id?: string; name: string; description?: string; effect: PolicyEffect; permissions: string[]; conditionExpr: AbacConditionExpr; priority?: number },
  ) {
    const id = dto.id || `pol_${uuidv4().replace(/-/g, '').slice(0, 14)}`;
    await this.dbService.query(
      `INSERT INTO iam_abac_policies (id, tenant_id, name, description, effect, permissions, condition_expr, priority, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, true)
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, effect = EXCLUDED.effect, permissions = EXCLUDED.permissions, condition_expr = EXCLUDED.condition_expr, priority = EXCLUDED.priority, updated_at = NOW()`,
      [id, tenantId, dto.name, dto.description || '', dto.effect, dto.permissions, JSON.stringify(dto.conditionExpr || {}), dto.priority ?? 100],
      tenantId,
    );
    return { id, ...dto };
  }

  async deleteAbacPolicy(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM iam_abac_policies WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }
}
