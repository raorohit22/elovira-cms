/**
 * @fileoverview Dynamic Role Lifecycle, Cloning, Inheritance & Comparison Service
 * @module modules/iam/services/dynamic-role.service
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
import { SYSTEM_ROLE_ID_SET } from '../constants/system-roles';
import { IamService } from '../iam.service';
import {
  DataScope,
  ExtendedRoleRecord,
  RoleInheritanceSpec,
} from '../types/authorization.types';
import {
  expandRoleInheritanceDag,
  wouldInheritanceCreateCycle,
} from './authorization-graph.helper';

@Injectable()
export class DynamicRoleService {
  constructor(
    private readonly dbService: DatabaseService,
    @Optional() private readonly iamService?: IamService,
  ) {}

  /** Lists active/inactive tenant & system roles with inheritance, user counts & landing routes. */
  async listExtendedRoles(
    tenantId: string,
    callerIsSuperAdmin = false,
  ): Promise<ExtendedRoleRecord[]> {
    const res = await this.dbService.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return client.query<Record<string, unknown>>(
        `SELECT r.id, r.code, r.name, r.description, r.is_system, COALESCE(r.is_template, false) AS is_template,
                COALESCE(r.is_active, true) AS is_active, COALESCE(r.landing_route, '/') AS landing_route,
                COALESCE(r.priority, 100) AS priority, r.cloned_from_role_id, r.tenant_id, r.created_at, r.updated_at,
                COALESCE(array_agg(DISTINCT rp.permission) FILTER (WHERE rp.permission IS NOT NULL), '{}') AS permissions,
                (SELECT COUNT(DISTINCT ura.user_id)::int FROM iam_user_role_assignments ura
                 WHERE ura.role_id = r.id AND ura.tenant_id = $1 AND ura.is_active = true) AS assigned_user_count
         FROM roles r
         LEFT JOIN role_permissions rp ON rp.role_id = r.id
         WHERE (r.tenant_id = $1 OR r.tenant_id = 'system') AND r.deleted_at IS NULL
         GROUP BY r.id
         ORDER BY COALESCE(r.priority, 100) ASC, r.name ASC`,
        [tenantId],
      );
    });

    const inheritRes = await this.dbService.query<Record<string, unknown>>(
      `SELECT i.*, pr.name AS parent_name
       FROM iam_role_inheritance i
       JOIN roles pr ON pr.id = i.parent_role_id
       WHERE i.tenant_id = $1 OR i.tenant_id = 'system'`,
      [tenantId],
      tenantId,
    );

    const inheritMap = new Map<string, RoleInheritanceSpec[]>();
    for (const row of inheritRes.rows) {
      const list = inheritMap.get(String(row.role_id)) || [];
      list.push({
        id: String(row.id),
        roleId: String(row.role_id),
        parentRoleId: String(row.parent_role_id),
        parentRoleName: String(row.parent_name),
        inheritMode: row.inherit_mode === 'SELECTED' ? 'SELECTED' : 'ALL',
        includedPermissions: (row.included_permissions as string[]) || [],
        excludedPermissions: (row.excluded_permissions as string[]) || [],
      });
      inheritMap.set(String(row.role_id), list);
    }

    const scopesRes = await this.dbService.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return client.query<{ role_id: string; permission: string; data_scope: DataScope }>(
        `SELECT rp.role_id, rp.permission, COALESCE(rp.data_scope, 'TENANT') AS data_scope
         FROM role_permissions rp
         JOIN roles r ON r.id = rp.role_id
         WHERE (r.tenant_id = $1 OR r.tenant_id = 'system') AND r.deleted_at IS NULL`,
        [tenantId],
      );
    });

    const scopeMap = new Map<string, Record<string, DataScope>>();
    for (const sr of scopesRes.rows) {
      const existing = scopeMap.get(sr.role_id) || {};
      existing[sr.permission] = sr.data_scope;
      scopeMap.set(sr.role_id, existing);
    }

    const mapped: ExtendedRoleRecord[] = res.rows.map((r) => ({
      id: String(r.id),
      code: String(r.code || r.id),
      name: String(r.name),
      description: r.description ? String(r.description) : undefined,
      isSystem: Boolean(r.is_system),
      isTemplate: Boolean(r.is_template),
      isActive: Boolean(r.is_active),
      landingRoute: String(r.landing_route || '/'),
      priority: Number(r.priority ?? 100),
      clonedFromRoleId: r.cloned_from_role_id ? String(r.cloned_from_role_id) : undefined,
      tenantId: String(r.tenant_id),
      permissions: (r.permissions as string[]) || [],
      permissionScopes: scopeMap.get(String(r.id)) || {},
      inheritedParents: inheritMap.get(String(r.id)) || [],
      assignedUserCount: Number(r.assigned_user_count || 0),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    }));

    return callerIsSuperAdmin
      ? mapped
      : mapped.filter((role) => role.id !== 'role_superadmin' && !role.permissions.includes('*'));
  }

  /** Clones an existing role (including optional inheritance and data scopes) cleanly. */
  async cloneRole(
    tenantId: string,
    sourceRoleId: string,
    payload: { name: string; description?: string; landingRoute?: string; cloneInheritance?: boolean },
    actor: AuthenticatedUser,
  ): Promise<{ id: string; name: string; permissions: string[] }> {
    const source = (await this.listExtendedRoles(tenantId, Boolean(actor.isSuperAdmin))).find(
      (r) => r.id === sourceRoleId,
    );
    if (!source) {
      throw new NotFoundException(`Source role '${sourceRoleId}' not found`);
    }

    assertCallerCanAssignPermissions(actor, source.permissions);
    const newId = `role_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const codeSlug = payload.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const code = codeSlug ? (codeSlug.startsWith('role_') ? codeSlug : `role_${codeSlug}`) : newId;

    await this.dbService.transaction(async (client) => {
      await client.query(
        `INSERT INTO roles (id, code, name, description, is_system, is_template, is_active, landing_route, priority, cloned_from_role_id, tenant_id)
         VALUES ($1, $2, $3, $4, false, false, true, $5, $6, $7, $8)`,
        [
          newId,
          code,
          payload.name.trim(),
          payload.description || `Cloned from ${source.name}`,
          payload.landingRoute || source.landingRoute || '/',
          source.priority ?? 100,
          source.id,
          tenantId,
        ],
      );

      for (const perm of source.permissions) {
        await client.query(
          `INSERT INTO role_permissions (role_id, permission, tenant_id, data_scope, granted_by)
           VALUES ($1, $2, $3, 'TENANT', $4) ON CONFLICT (role_id, permission) DO NOTHING`,
          [newId, perm, tenantId, actor.id],
        );
      }

      if (payload.cloneInheritance) {
        for (const edge of source.inheritedParents) {
          await client.query(
            `INSERT INTO iam_role_inheritance (id, tenant_id, role_id, parent_role_id, inherit_mode, included_permissions, excluded_permissions, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT DO NOTHING`,
            [
              `inh_${uuidv4().replace(/-/g, '').slice(0, 14)}`,
              tenantId,
              newId,
              edge.parentRoleId,
              edge.inheritMode,
              edge.includedPermissions,
              edge.excludedPermissions,
              actor.id,
            ],
          );
        }
      }
    }, tenantId);

    await this.iamService?.invalidateTenantPermissions(tenantId);
    return { id: newId, name: payload.name.trim(), permissions: source.permissions };
  }

  /** Activates or deactivates a custom role without erasing historical audit references. */
  async setRoleActiveStatus(
    tenantId: string,
    roleId: string,
    isActive: boolean,
    actor: AuthenticatedUser,
  ): Promise<{ id: string; isActive: boolean }> {
    if (roleId === 'role_superadmin' || roleId === 'role_org_admin') {
      throw new BadRequestException('Core system administration roles cannot be deactivated');
    }
    const res = await this.dbService.query<{ tenant_id: string; is_system: boolean }>(
      `SELECT tenant_id, is_system FROM roles WHERE id = $1 AND deleted_at IS NULL LIMIT 1`,
      [roleId],
      tenantId,
    );
    const existing = res.rows[0];
    if (!existing) throw new NotFoundException(`Role '${roleId}' not found`);
    if (!actor.isSuperAdmin && (existing.is_system || SYSTEM_ROLE_ID_SET.has(roleId) || existing.tenant_id !== tenantId)) {
      throw new ForbiddenException('Access denied: cannot change activation status of built-in or cross-tenant role');
    }
    await this.dbService.query(
      `UPDATE roles SET is_active = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3`,
      [isActive, roleId, existing.tenant_id],
      tenantId,
    );
    await this.iamService?.invalidateTenantPermissions(tenantId);
    return { id: roleId, isActive };
  }

  /** Configures controlled role inheritance with strict DAG acyclicity & ceiling checks. */
  async configureRoleInheritance(
    tenantId: string,
    roleId: string,
    parents: Array<{
      parentRoleId: string;
      inheritMode?: 'ALL' | 'SELECTED';
      includedPermissions?: string[];
      excludedPermissions?: string[];
    }>,
    actor: AuthenticatedUser,
  ): Promise<RoleInheritanceSpec[]> {
    if (roleId === 'role_superadmin') {
      throw new BadRequestException('SuperAdmin cannot participate in custom role inheritance');
    }

    const parentIds = parents.map((p) => p.parentRoleId);
    if (parentIds.includes('role_superadmin')) {
      throw new ForbiddenException('No role may inherit from platform SuperAdmin');
    }

    const roles = await this.listExtendedRoles(tenantId, Boolean(actor.isSuperAdmin));
    const roleMap = new Map(roles.map((r) => [r.id, r]));
    const target = roleMap.get(roleId);
    if (!target) throw new NotFoundException(`Target role '${roleId}' not found`);
    if (!actor.isSuperAdmin && target.tenantId !== tenantId) {
      throw new ForbiddenException('Access denied: cannot modify inheritance on global system roles');
    }

    const existingEdges = roles.flatMap((r) => r.inheritedParents);
    if (wouldInheritanceCreateCycle(roleId, parentIds, existingEdges)) {
      throw new BadRequestException('Cyclic role inheritance detected and rejected');
    }

    for (const parentSpec of parents) {
      const parentRole = roleMap.get(parentSpec.parentRoleId);
      if (!parentRole) {
        throw new NotFoundException(`Parent role '${parentSpec.parentRoleId}' not found`);
      }
      const inheritedCandidates =
        parentSpec.inheritMode === 'SELECTED' && parentSpec.includedPermissions?.length
          ? parentSpec.includedPermissions
          : parentRole.permissions.filter((p) => !(parentSpec.excludedPermissions || []).includes(p));
      assertCallerCanAssignPermissions(actor, inheritedCandidates);
    }

    await this.dbService.transaction(async (client) => {
      await client.query(
        `DELETE FROM iam_role_inheritance WHERE tenant_id = $1 AND role_id = $2`,
        [tenantId, roleId],
      );
      for (const spec of parents) {
        await client.query(
          `INSERT INTO iam_role_inheritance (id, tenant_id, role_id, parent_role_id, inherit_mode, included_permissions, excluded_permissions, created_by)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            `inh_${uuidv4().replace(/-/g, '').slice(0, 14)}`,
            tenantId,
            roleId,
            spec.parentRoleId,
            spec.inheritMode || 'ALL',
            spec.includedPermissions || [],
            spec.excludedPermissions || [],
            actor.id,
          ],
        );
      }
    }, tenantId);

    await this.iamService?.invalidateTenantPermissions(tenantId);
    return (await this.listExtendedRoles(tenantId, Boolean(actor.isSuperAdmin))).find((r) => r.id === roleId)
      ?.inheritedParents || [];
  }

  /** Updates per-permission data scopes on a role cleanly. */
  async updatePermissionScopes(
    tenantId: string,
    roleId: string,
    scopes: Record<string, DataScope>,
    actor: AuthenticatedUser,
  ): Promise<{ updated: number }> {
    const role = (await this.listExtendedRoles(tenantId, Boolean(actor.isSuperAdmin))).find((r) => r.id === roleId);
    if (!role) throw new NotFoundException(`Role '${roleId}' not found`);
    if (!actor.isSuperAdmin && role.tenantId !== tenantId) {
      throw new ForbiddenException('Access denied: cannot modify system role scopes');
    }
    let updated = 0;
    for (const [permission, scope] of Object.entries(scopes)) {
      const res = await this.dbService.query(
        `UPDATE role_permissions SET data_scope = $1 WHERE role_id = $2 AND permission = $3`,
        [scope, roleId, permission],
        tenantId,
      );
      updated += res.rowCount || 0;
    }
    await this.iamService?.invalidateTenantPermissions(tenantId);
    return { updated };
  }

  /** Side-by-side comparison of direct + inherited permissions between any two roles. */
  async compareRoles(tenantId: string, roleIdA: string, roleIdB: string, callerIsSuperAdmin = false) {
    const roles = await this.listExtendedRoles(tenantId, callerIsSuperAdmin);
    const roleA = roles.find((r) => r.id === roleIdA);
    const roleB = roles.find((r) => r.id === roleIdB);
    if (!roleA || !roleB) {
      throw new NotFoundException('One or both comparison roles not found');
    }

    const roleNames = new Map(roles.map((r) => [r.id, r.name]));
    const directPerms = new Map(roles.map((r) => [r.id, r.permissions]));
    const edges = roles.flatMap((r) => r.inheritedParents);

    const expA = expandRoleInheritanceDag({
      directRoleIds: [roleA.id],
      roleNames,
      directPermsByRole: directPerms,
      inheritanceEdges: edges,
    });
    const expB = expandRoleInheritanceDag({
      directRoleIds: [roleB.id],
      roleNames,
      directPermsByRole: directPerms,
      inheritanceEdges: edges,
    });

    const setA = new Set(expA.effectivePermissions);
    const setB = new Set(expB.effectivePermissions);
    return {
      roleA: { id: roleA.id, name: roleA.name, totalEffective: setA.size },
      roleB: { id: roleB.id, name: roleB.name, totalEffective: setB.size },
      shared: expA.effectivePermissions.filter((p) => setB.has(p)),
      onlyInA: expA.effectivePermissions.filter((p) => !setB.has(p)),
      onlyInB: expB.effectivePermissions.filter((p) => !setA.has(p)),
    };
  }
}
