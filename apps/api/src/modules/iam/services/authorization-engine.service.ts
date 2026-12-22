/**
 * @fileoverview Deterministic 8-Step Hybrid RBAC + Inheritance + ABAC + ReBAC Engine
 * @module modules/iam/services/authorization-engine.service
 */

import { Injectable, Optional } from '@nestjs/common';
import { PoolClient } from 'pg';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import {
  isExplicitlyDenied,
  matchesPermissionPattern,
} from '../../../common/utils/permission-matcher';
import {
  AccessDecisionResult,
  AccessSimulationRequest,
  EffectiveAccessProfile,
} from '../types/authorization.types';
import {
  evaluateAbacPolicies,
  evaluateScopeAndRelationships,
  expandRoleInheritanceDag,
  resolveLandingRouteFromRoles,
} from './authorization-graph.helper';
import {
  hasScopedAssignmentsForUser,
  loadAbacPolicies,
  loadActiveBreakGlass,
  loadActiveDelegations,
  loadActiveOverrides,
  loadActiveScopedRoles,
  loadInheritanceEdges,
  loadRolePermissionsMap,
  loadUserRelationships,
} from './authorization-store.helper';

@Injectable()
export class AuthorizationEngineService {
  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  private async withBypass<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    return this.dbService!.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return work(client);
    });
  }

  /** Resolves a user's complete effective authorization profile within a tenant and optional branch. */
  async resolveEffectiveProfile(
    userId: string,
    tenantId: string,
    activeBranchId?: string,
  ): Promise<EffectiveAccessProfile> {
    if (!this.dbService?.getPool?.()) {
      return {
        userId,
        tenantId,
        roles: [],
        landingRoute: '/',
        effectivePermissions: [],
        deniedPermissions: [],
        permissionScopes: {},
        inheritanceSources: {},
        allowedBranches: ['*'],
        allowedDepartments: ['*'],
        activeDelegations: [],
      };
    }

    return this.withBypass(async (client) => {
      const allActiveRoles = await loadActiveScopedRoles(client, userId, tenantId);
      const branches = allActiveRoles.some((r) => !r.branchId)
        ? ['*']
        : Array.from(new Set(allActiveRoles.map((r) => String(r.branchId)).filter(Boolean)));
      const departments = allActiveRoles.some((r) => !r.departmentId)
        ? ['*']
        : Array.from(new Set(allActiveRoles.map((r) => String(r.departmentId)).filter(Boolean)));

      const roles = activeBranchId
        ? allActiveRoles.filter((r) => !r.branchId || r.branchId === activeBranchId)
        : allActiveRoles;

      const allRolesRes = await client.query<{ id: string; name: string }>(
        `SELECT id, name FROM roles WHERE (tenant_id = $1 OR tenant_id = 'system') AND deleted_at IS NULL AND is_active = true`,
        [tenantId],
      );
      const roleNames = new Map(allRolesRes.rows.map((r) => [String(r.id), String(r.name)]));

      const { directPermsByRole, scopeByPerm } = await loadRolePermissionsMap(client, tenantId);
      const inheritanceEdges = await loadInheritanceEdges(client, tenantId);
      const expanded = expandRoleInheritanceDag({
        directRoleIds: roles.map((r) => r.id),
        roleNames,
        directPermsByRole,
        inheritanceEdges,
      });

      const overrides = await loadActiveOverrides(client, userId, tenantId, activeBranchId);
      const delegations = await loadActiveDelegations(client, userId, tenantId, activeBranchId);

      const allowSet = new Set<string>(expanded.effectivePermissions);
      const denySet = new Set<string>();

      for (const ov of overrides) {
        if (ov.effect === 'DENY') {
          denySet.add(ov.permission);
        } else {
          allowSet.add(ov.permission);
          scopeByPerm[ov.permission] = ov.dataScope;
        }
      }
      for (const del of delegations) {
        for (const perm of del.permissions) allowSet.add(perm);
      }

      const hasAssignments =
        roles.length > 0 ||
        overrides.length > 0 ||
        delegations.length > 0 ||
        (await hasScopedAssignmentsForUser(client, userId, tenantId));

      return {
        userId,
        tenantId,
        roles,
        landingRoute: resolveLandingRouteFromRoles(roles),
        effectivePermissions: Array.from(allowSet).filter((perm) => !isExplicitlyDenied(denySet, perm)),
        deniedPermissions: Array.from(denySet),
        permissionScopes: scopeByPerm,
        inheritanceSources: expanded.inheritanceSources,
        allowedBranches: branches,
        allowedDepartments: departments,
        hasExplicitAssignments: hasAssignments,
        activeDelegations: delegations,
      };
    });
  }

  /** Simulates or enforces full 8-step access evaluation (RBAC -> Inheritance -> Deny -> ABAC -> Scope/ReBAC -> Break-Glass). */
  async evaluateAccess(tenantId: string, req: AccessSimulationRequest): Promise<AccessDecisionResult> {
    if (!req.userId) {
      return {
        allowed: false,
        decisionCode: 'DENIED_UNAUTHENTICATED',
        reason: 'Caller identity is unauthenticated',
        matchedRoles: [],
        matchedRoleNames: [],
        inheritanceChain: [],
        inheritanceChainNames: [],
        dataScopeApplied: 'OWN_RECORD',
      };
    }

    const profile = await this.resolveEffectiveProfile(req.userId, tenantId, req.branchId);
    const roleIds = profile.roles.map((r) => r.id);
    const matchedRoleNames = profile.roles.map((r) => r.name).filter(Boolean);
    const chainNames = profile.inheritanceSources[req.permission] || [];

    if (isExplicitlyDenied(profile.deniedPermissions, req.permission)) {
      return {
        allowed: false,
        decisionCode: 'DENIED_EXPLICIT_USER_OVERRIDE',
        reason: `Explicit DENY override blocks '${req.permission}'`,
        matchedRoles: roleIds,
        matchedRoleNames,
        inheritanceChain: [],
        inheritanceChainNames: [],
        dataScopeApplied: 'TENANT',
      };
    }

    if (roleIds.includes('role_superadmin')) {
      return {
        allowed: true,
        decisionCode: 'ALLOWED_SUPERADMIN',
        reason: 'Platform SuperAdmin wildcard privilege',
        matchedRoles: roleIds,
        matchedRoleNames,
        inheritanceChain: [],
        inheritanceChainNames: [],
        dataScopeApplied: 'PLATFORM',
      };
    }

    if (!matchesPermissionPattern(profile.effectivePermissions, req.permission)) {
      return {
        allowed: false,
        decisionCode: 'DENIED_MISSING_PERMISSION',
        reason: `Missing effective grant for '${req.permission}'`,
        matchedRoles: roleIds,
        matchedRoleNames,
        inheritanceChain: [],
        inheritanceChainNames: [],
        dataScopeApplied: 'TENANT',
      };
    }

    const [abacPolicies, relationships, breakGlassSessions] = this.dbService?.getPool?.()
      ? await this.withBypass((client) =>
          Promise.all([
            loadAbacPolicies(client, tenantId),
            loadUserRelationships(client, tenantId, req.userId),
            loadActiveBreakGlass(client, tenantId, req.userId),
          ]),
        )
      : [[], [], []];

    const blockingPolicy = evaluateAbacPolicies(abacPolicies, req);
    if (blockingPolicy) {
      return {
        allowed: false,
        decisionCode: 'DENIED_ABAC_POLICY',
        reason: `Blocked by ABAC policy '${blockingPolicy.name}'`,
        matchedRoles: roleIds,
        matchedRoleNames,
        inheritanceChain: chainNames,
        inheritanceChainNames: chainNames,
        dataScopeApplied: profile.permissionScopes[req.permission] || 'TENANT',
        matchedAbacPolicy: blockingPolicy.name,
      };
    }

    const dataScope = profile.permissionScopes[req.permission] || 'TENANT';
    const scopeResult = evaluateScopeAndRelationships(dataScope, req, {
      userId: req.userId,
      allowedBranches: profile.allowedBranches,
      allowedDepartments: profile.allowedDepartments,
      relationships,
      breakGlassSessions,
    });

    if (!scopeResult.allowed) {
      return {
        allowed: false,
        decisionCode: 'DENIED_SCOPE_OR_RELATIONSHIP',
        reason: scopeResult.reason,
        matchedRoles: roleIds,
        matchedRoleNames,
        inheritanceChain: chainNames,
        inheritanceChainNames: chainNames,
        dataScopeApplied: dataScope,
      };
    }

    const matchedDel = profile.activeDelegations.find((d) =>
      matchesPermissionPattern(d.permissions, req.permission),
    );
    const decisionCode = scopeResult.breakGlassSessionId
      ? 'ALLOWED_BREAK_GLASS'
      : matchedDel
        ? 'ALLOWED_DELEGATION'
        : 'ALLOWED_ROLE_OR_INHERITANCE';

    return {
      allowed: true,
      decisionCode,
      reason: scopeResult.reason,
      matchedRoles: roleIds,
      matchedRoleNames,
      inheritanceChain: chainNames,
      inheritanceChainNames: chainNames,
      dataScopeApplied: dataScope,
      matchedDelegationId: matchedDel?.id,
      breakGlassSessionId: scopeResult.breakGlassSessionId,
    };
  }
}
