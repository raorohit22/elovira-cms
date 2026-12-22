/**
 * @fileoverview Pure Authorization Graph, Inheritance DAG, ABAC & Scope Evaluators
 * @module modules/iam/services/authorization-graph.helper
 */

import {
  isExplicitlyDenied,
  matchesPermissionPattern,
} from '../../../common/utils/permission-matcher';
import {
  AbacPolicyRecord,
  AccessSimulationRequest,
  BreakGlassSessionRecord,
  DataScope,
  ResourceRelationshipRecord,
  RoleInheritanceSpec,
} from '../types/authorization.types';

export interface ExpandedInheritanceResult {
  effectivePermissions: string[];
  inheritanceSources: Record<string, string[]>;
  matchedRoles: string[];
  inheritanceChain: string[];
  inheritanceChainNames: string[];
}

export interface DagExpansionInput {
  directRoleIds: readonly string[];
  roleNames: ReadonlyMap<string, string>;
  directPermsByRole: ReadonlyMap<string, readonly string[]>;
  inheritanceEdges: readonly RoleInheritanceSpec[];
}

/**
 * Checks whether assigning `newParentIds` to `roleId` would create a cycle in the inheritance DAG.
 */
export function wouldInheritanceCreateCycle(
  roleId: string,
  newParentIds: readonly string[],
  existingEdges: readonly Pick<RoleInheritanceSpec, 'roleId' | 'parentRoleId'>[],
): boolean {
  const parentsByChild = new Map<string, string[]>();
  for (const edge of existingEdges) {
    if (edge.roleId === roleId) continue;
    const list = parentsByChild.get(edge.roleId) || [];
    list.push(edge.parentRoleId);
    parentsByChild.set(edge.roleId, list);
  }
  parentsByChild.set(roleId, [...newParentIds]);

  const queue = [...newParentIds];
  const visited = new Set<string>();
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === roleId) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const nextParent of parentsByChild.get(current) || []) {
      queue.push(nextParent);
    }
  }
  return false;
}

function collectInheritedForEdge(
  parentPerms: readonly string[],
  edge: RoleInheritanceSpec,
): string[] {
  const excluded = new Set(edge.excludedPermissions || []);
  const included = new Set(edge.includedPermissions || []);

  return parentPerms.filter((perm) => {
    if (perm === '*' || perm.startsWith('tenancy:') || perm.startsWith('platform.')) {
      return false;
    }
    if (excluded.has(perm)) return false;
    if (edge.inheritMode === 'SELECTED') {
      return included.has(perm) || matchesPermissionPattern(edge.includedPermissions, perm);
    }
    return true;
  });
}

/**
 * Expands direct roles and their controlled inheritance DAG without cycles.
 */
export function expandRoleInheritanceDag(input: DagExpansionInput): ExpandedInheritanceResult {
  const grantedSet = new Set<string>();
  const sources: Record<string, string[]> = {};
  const matchedRoles = [...input.directRoleIds];
  const chain: string[] = [];
  const chainNames: string[] = [];

  const edgesByChild = new Map<string, RoleInheritanceSpec[]>();
  for (const edge of input.inheritanceEdges) {
    const list = edgesByChild.get(edge.roleId) || [];
    list.push(edge);
    edgesByChild.set(edge.roleId, list);
  }

  for (const rid of input.directRoleIds) {
    const label = input.roleNames.get(rid) || rid;
    for (const perm of input.directPermsByRole.get(rid) || []) {
      grantedSet.add(perm);
      if (!sources[perm]) sources[perm] = [];
      if (!sources[perm].includes(label)) sources[perm].push(label);
    }
  }

  const queue = input.directRoleIds.flatMap((rid) => edgesByChild.get(rid) || []);
  const visitedParents = new Set<string>(input.directRoleIds);

  while (queue.length > 0) {
    const edge = queue.shift()!;
    const childLabel = input.roleNames.get(edge.roleId) || edge.roleId;
    const parentLabel = input.roleNames.get(edge.parentRoleId) || edge.parentRoleId;
    const rawParentPerms = input.directPermsByRole.get(edge.parentRoleId) || [];
    const inheritedPerms = collectInheritedForEdge(rawParentPerms, edge);

    chain.push(`${edge.roleId}->${edge.parentRoleId}`);
    chainNames.push(`${childLabel} -> ${parentLabel}`);
    for (const perm of inheritedPerms) {
      grantedSet.add(perm);
      const tag = `Inherited: ${parentLabel}`;
      if (!sources[perm]) sources[perm] = [];
      if (!sources[perm].includes(tag)) sources[perm].push(tag);
    }

    if (!visitedParents.has(edge.parentRoleId)) {
      visitedParents.add(edge.parentRoleId);
      for (const nextEdge of edgesByChild.get(edge.parentRoleId) || []) {
        queue.push(nextEdge);
      }
    }
  }

  return {
    effectivePermissions: Array.from(grantedSet),
    inheritanceSources: sources,
    matchedRoles,
    inheritanceChain: chain,
    inheritanceChainNames: chainNames,
  };
}

/** Picks canonical highest-priority landing route dynamically from assigned roles. */
export function resolveLandingRouteFromRoles(
  roles: ReadonlyArray<{ landingRoute?: string; priority?: number }>,
): string {
  const sorted = [...roles].sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100));
  const specific = sorted.find((r) => r.landingRoute && r.landingRoute !== '/');
  return specific?.landingRoute || sorted[0]?.landingRoute || '/';
}

function policyMatchesContext(
  policy: AbacPolicyRecord,
  req: AccessSimulationRequest,
): boolean {
  const cond = policy.conditionExpr || {};
  if (cond.branchIds?.length && (!req.branchId || !cond.branchIds.includes(req.branchId))) {
    return false;
  }
  if (cond.departmentIds?.length && (!req.departmentId || !cond.departmentIds.includes(req.departmentId))) {
    return false;
  }
  if (cond.blockedStatuses?.length) {
    if (!req.resourceStatus || !cond.blockedStatuses.includes(req.resourceStatus)) {
      return false;
    }
  }
  if (cond.allowedEmploymentStatuses?.length && req.employmentStatus) {
    if (!cond.allowedEmploymentStatuses.includes(req.employmentStatus)) {
      return false;
    }
  }
  if (cond.utcHourStart !== undefined && cond.utcHourEnd !== undefined) {
    const hour = req.simulateUtcHour ?? new Date().getUTCHours();
    if (hour < cond.utcHourStart || hour >= cond.utcHourEnd) {
      return false;
    }
  }
  return true;
}

/** Evaluates active ABAC DENY/ALLOW policies sorted by priority ascending. */
export function evaluateAbacPolicies(
  policies: readonly AbacPolicyRecord[],
  req: AccessSimulationRequest,
): AbacPolicyRecord | null {
  const ordered = [...policies]
    .filter((pol) => pol.isActive && matchesPermissionPattern(pol.permissions, req.permission))
    .sort((a, b) => a.priority - b.priority);

  for (const pol of ordered) {
    if (pol.effect === 'DENY' && policyMatchesContext(pol, req)) {
      return pol;
    }
  }
  return null;
}

/** Checks whether contextual DataScope & ReBAC rules permit access, or break-glass overrides it. */
export function evaluateScopeAndRelationships(
  scope: DataScope,
  req: AccessSimulationRequest,
  context: {
    userId: string;
    allowedBranches: readonly string[];
    allowedDepartments: readonly string[];
    relationships: readonly ResourceRelationshipRecord[];
    breakGlassSessions: readonly BreakGlassSessionRecord[];
  },
): { allowed: boolean; breakGlassSessionId?: string; reason: string } {
  if (scope === 'PLATFORM' || scope === 'TENANT' || scope === 'ALL_BRANCHES') {
    return { allowed: true, reason: `Satisfied ${scope} data scope` };
  }

  if (scope === 'ASSIGNED_BRANCHES' || scope === 'CURRENT_BRANCH') {
    const allowedAll = context.allowedBranches.includes('*');
    if (allowedAll || !req.branchId || context.allowedBranches.includes(req.branchId)) {
      return { allowed: true, reason: `Branch access verified within ${scope}` };
    }
  } else if (scope === 'ASSIGNED_DEPARTMENTS') {
    const allowedAll = context.allowedDepartments.includes('*');
    if (allowedAll || !req.departmentId || context.allowedDepartments.includes(req.departmentId)) {
      return { allowed: true, reason: 'Department access verified' };
    }
  } else if (scope === 'CREATED_BY_USER' || scope === 'OWN_RECORD') {
    if (!req.resourceOwnerUserId || req.resourceOwnerUserId === context.userId) {
      return { allowed: true, reason: `Ownership verified (${scope})` };
    }
  } else if (scope === 'ASSIGNED_PATIENTS' || scope === 'ASSIGNED_APPOINTMENTS') {
    const targetId = req.patientId || req.resourceId;
    if (!targetId) {
      return { allowed: true, reason: `${scope} list filter applies at query layer` };
    }
    const matchedRel = context.relationships.some(
      (r) => r.isActive && r.resourceId === targetId,
    );
    if (matchedRel) {
      return { allowed: true, reason: 'Verified active care-team/practitioner relationship' };
    }
  }

  // Clinical read Break-Glass fallback (never bypasses financial/IAM/destructive operations)
  const isClinicalDomain =
    req.permission.startsWith('patients.')
    || req.permission.startsWith('clinical.')
    || req.permission.startsWith('clinic:');
  const isClinicalRead =
    isClinicalDomain
    && (req.permission.endsWith('.read') || req.permission.endsWith(':read'));
  if (req.patientId && isClinicalRead && !isExplicitlyDenied([], req.permission)) {
    const now = Date.now();
    const bg = context.breakGlassSessions.find(
      (s) =>
        s.patientId === req.patientId
        && s.status === 'ACTIVE'
        && !s.revokedAt
        && new Date(s.expiresAt).getTime() > now,
    );
    if (bg) {
      return {
        allowed: true,
        breakGlassSessionId: bg.id,
        reason: `Emergency Break-Glass access active (${bg.emergencyCategory})`,
      };
    }
  }

  return {
    allowed: false,
    reason: `Denied by ${scope} boundary or missing resource relationship`,
  };
}
