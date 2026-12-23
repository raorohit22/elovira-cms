/**
 * @fileoverview Administration & Governance Search Provider (Users, Roles, Audit Logs)
 * @module modules/search/providers/search-admin.provider
 */

import { Injectable } from '@nestjs/common';
import type { GlobalSearchCategory, GlobalSearchEntityType, SearchResultItem } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { GlobalSearchProvider, SearchExecutionContext } from '../global-search.types';
import {
  appendBranchOperatorCondition,
  appendDateCondition,
  appendStatusCondition,
  appendTextSearchCondition,
  computeRelevanceRank,
  filterAuthorizedActions,
  formatHumanLabel,
  formatShortDate,
  hasSearchPermission,
  isInternalSurrogateId,
  resolveEntitySearchTerm,
  shouldExecuteEntity,
} from '../global-search-scoring.helper';

@Injectable()
export class AdminSearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'administration';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['administration'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = ['user', 'role', 'audit_log'];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Promise<SearchResultItem[]>[] = [];

    if (shouldExecuteEntity(ctx, 'administration', 'user') && hasSearchPermission(ctx, ['users:read', 'iam.user.read', 'security.users.read'])) {
      tasks.push(this.searchUsers(ctx));
    }
    if (shouldExecuteEntity(ctx, 'administration', 'role') && hasSearchPermission(ctx, ['iam:roles:read', 'iam.role.read'])) {
      tasks.push(this.searchRoles(ctx));
    }
    if (shouldExecuteEntity(ctx, 'administration', 'audit_log') && hasSearchPermission(ctx, ['audit:read', 'security.audit.read', 'iam.audit.read'])) {
      tasks.push(this.searchAuditLogs(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchUsers(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['u.tenant_id = $1'];

    if (!ctx.isSuperAdmin) {
      conditions.push(
        `NOT EXISTS (SELECT 1 FROM user_roles ur_sa WHERE ur_sa.user_id = u.id AND ur_sa.role_id = 'role_superadmin')`,
      );
    }
    if (!ctx.isSuperAdmin && !ctx.allowedBranches.includes('*')) {
      params.push(ctx.allowedBranches);
      conditions.push(`(u.branch_id IS NULL OR u.branch_id = ANY($${params.length}::text[]))`);
    }
    if (ctx.activeBranchId) {
      params.push(ctx.activeBranchId);
      conditions.push(`(u.branch_id IS NULL OR u.branch_id = $${params.length})`);
    }
    appendBranchOperatorCondition(conditions, params, ctx, 'u.branch_id');
    appendStatusCondition(conditions, params, ctx, 'u.status');
    appendTextSearchCondition(
      conditions,
      params,
      ["u.first_name || ' ' || u.last_name", 'u.email', 'u.username', 'u.designation'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.username, u.designation, u.status, u.updated_at
       FROM users u
       WHERE ${conditions.join(' AND ')}
       ORDER BY u.first_name ASC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const id = String(r.id);
      const email = String(r.email);
      const fullName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || email;
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: fullName,
        exactIdentifiers: [id, email, String(r.username || '')],
        secondaryFields: [{ field: 'designation', value: String(r.designation || '') }],
        updatedAt: r.updated_at as string,
      });

      return {
        id,
        entityType: 'user',
        category: 'administration',
        title: fullName,
        subtitle: `${email}${r.designation ? ` • ${String(r.designation)}` : ''}`,
        code: String(r.username || email),
        status: formatHumanLabel(String(r.status || 'active'), 'Active'),
        metadata: [{ label: 'Updated', value: formatShortDate(r.updated_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/users?q=${encodeURIComponent(email)}`,
        actions: filterAuthorizedActions(ctx, [
          { id: 'open_user', label: 'Manage User', href: `/users?q=${encodeURIComponent(email)}`, intent: 'primary' },
          { id: 'sim_user', label: 'Access Simulator', href: `/iam/simulator`, requiredPermissions: ['iam:roles:read', 'iam.simulator.execute'] },
        ]),
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchRoles(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ["(tenant_id = $1 OR tenant_id = 'system')", 'deleted_at IS NULL'];

    appendTextSearchCondition(conditions, params, ['name', 'code', 'description'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, description, is_system, is_active, updated_at
       FROM roles
       WHERE ${conditions.join(' AND ')}
       ORDER BY is_system DESC, name ASC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const name = String(r.name);
      const code = String(r.code || r.id);
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: name,
        exactIdentifiers: [String(r.id), code],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'role',
        category: 'administration',
        title: name,
        subtitle: String(r.description || (r.is_system ? 'System Role' : 'Custom Role')),
        code: r.is_system ? 'System Role' : 'Custom Role',
        status: r.is_active === false ? 'Inactive' : 'Active',
        metadata: [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/roles-and-permissions?q=${encodeURIComponent(name)}`,
        actions: [{ id: 'open_role', label: 'View Permissions', href: `/roles-and-permissions?q=${encodeURIComponent(name)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchAuditLogs(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['al.tenant_id = $1'];

    appendDateCondition(conditions, params, ctx, 'al.created_at');
    appendTextSearchCondition(
      conditions,
      params,
      ['al.action', 'al.resource_type', 'al.resource_id', 'al.actor_id', "COALESCE(u.first_name || ' ' || u.last_name, '')"],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(Math.min(ctx.limitPerEntity, 6));
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT al.id, al.action, al.actor_id, al.resource_type, al.resource_id, al.created_at,
              u.first_name AS actor_first_name, u.last_name AS actor_last_name
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.actor_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY al.created_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const rawAction = String(r.action);
      const actionLabel = formatHumanLabel(rawAction, 'Audit Event');
      const resourceLabel = formatHumanLabel(String(r.resource_type || ''), 'Record');
      const actorFullName = `${String(r.actor_first_name || '')} ${String(r.actor_last_name || '')}`.trim();
      const rawActor = String(r.actor_id || '');
      const actorDisplay = actorFullName || (!isInternalSurrogateId(rawActor) ? formatHumanLabel(rawActor, 'System') : 'System User');
      const rawCode = String(r.resource_id || '');
      const safeCode = rawCode && !isInternalSurrogateId(rawCode) ? rawCode : undefined;
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: `${actionLabel} ${resourceLabel}`,
        exactIdentifiers: [String(r.id), rawCode, rawAction],
        updatedAt: r.created_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'audit_log',
        category: 'administration',
        title: `${actionLabel} — ${resourceLabel}`,
        subtitle: `By ${actorDisplay} • ${formatShortDate(r.created_at as string)}`,
        code: safeCode,
        status: 'Logged',
        metadata: [{ label: 'Time', value: formatShortDate(r.created_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/security/audit?q=${encodeURIComponent(rawAction)}`,
        actions: [{ id: 'open_audit', label: 'Audit Logs', href: `/security/audit?q=${encodeURIComponent(rawAction)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }
}
