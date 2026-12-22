/**
 * @fileoverview Enterprise IAM, RBAC, ABAC, ReBAC & Break-Glass Type Definitions
 * @module modules/iam/types/authorization.types
 */

export type DataScope =
  | 'PLATFORM'
  | 'TENANT'
  | 'ALL_BRANCHES'
  | 'ASSIGNED_BRANCHES'
  | 'CURRENT_BRANCH'
  | 'ASSIGNED_DEPARTMENTS'
  | 'ASSIGNED_PATIENTS'
  | 'ASSIGNED_APPOINTMENTS'
  | 'CREATED_BY_USER'
  | 'OWN_RECORD';

export type InheritanceMode = 'ALL' | 'SELECTED';
export type PolicyEffect = 'ALLOW' | 'DENY';

export interface RoleInheritanceSpec {
  id?: string;
  roleId: string;
  parentRoleId: string;
  parentRoleName?: string;
  inheritMode: InheritanceMode;
  includedPermissions: string[];
  excludedPermissions: string[];
}

export interface ExtendedRoleRecord {
  id: string;
  code: string;
  name: string;
  description?: string;
  isSystem: boolean;
  isTemplate: boolean;
  isActive: boolean;
  landingRoute: string;
  priority: number;
  clonedFromRoleId?: string;
  tenantId: string;
  permissions: string[];
  permissionScopes?: Record<string, DataScope>;
  inheritedParents: RoleInheritanceSpec[];
  assignedUserCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScopedRoleAssignmentRecord {
  id: string;
  tenantId: string;
  userId: string;
  roleId: string;
  roleName?: string;
  branchId?: string | null;
  branchName?: string | null;
  departmentId?: string | null;
  departmentName?: string | null;
  validFrom: string;
  validUntil?: string | null;
  isActive: boolean;
  assignedBy?: string;
  reason?: string;
}

export interface UserPermissionOverrideRecord {
  id: string;
  tenantId: string;
  userId: string;
  permission: string;
  effect: PolicyEffect;
  dataScope: DataScope;
  branchId?: string | null;
  departmentId?: string | null;
  validFrom: string;
  validUntil?: string | null;
  reason: string;
  grantedBy?: string;
  isActive: boolean;
  createdAt: string;
}

export interface PermissionDelegationRecord {
  id: string;
  tenantId: string;
  delegatorUserId: string;
  delegatorName?: string;
  delegateeUserId: string;
  delegateeName?: string;
  permissions: string[];
  branchId?: string | null;
  departmentId?: string | null;
  resourceType?: string | null;
  resourceId?: string | null;
  validFrom: string;
  validUntil: string;
  revokedAt?: string | null;
  revokedBy?: string | null;
  reason: string;
  createdAt: string;
}

export interface ResourceRelationshipRecord {
  id: string;
  tenantId: string;
  subjectType: 'USER' | 'PRACTITIONER' | 'DEPARTMENT';
  subjectId: string;
  relation: string;
  resourceType: string;
  resourceId: string;
  validFrom: string;
  validUntil?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface AbacConditionExpr {
  branchIds?: string[];
  departmentIds?: string[];
  blockedStatuses?: string[];
  requiredRelations?: string[];
  allowedEmploymentStatuses?: string[];
  maxSensitivity?: 'STANDARD' | 'CLINICAL_PHI' | 'FINANCIAL' | 'RESTRICTED_IAM';
  utcHourStart?: number;
  utcHourEnd?: number;
}

export interface AbacPolicyRecord {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  effect: PolicyEffect;
  permissions: string[];
  conditionExpr: AbacConditionExpr;
  priority: number;
  isActive: boolean;
  createdAt: string;
}

export interface BreakGlassSessionRecord {
  id: string;
  tenantId: string;
  userId: string;
  userName?: string;
  patientId: string;
  patientName?: string;
  branchId?: string | null;
  emergencyCategory: string;
  reason: string;
  activatedAt: string;
  expiresAt: string;
  revokedAt?: string | null;
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  reviewStatus: 'PENDING_REVIEW' | 'APPROVED' | 'FLAGGED';
  reviewedBy?: string | null;
  reviewNotes?: string | null;
  reviewedAt?: string | null;
}

export interface EffectiveAccessProfile {
  userId: string;
  tenantId: string;
  roles: Array<{
    id: string;
    code?: string;
    name: string;
    isSystem?: boolean;
    landingRoute: string;
    priority: number;
    branchId?: string | null;
    departmentId?: string | null;
    validUntil?: string | null;
  }>;
  landingRoute: string;
  effectivePermissions: string[];
  deniedPermissions: string[];
  permissionScopes: Record<string, DataScope>;
  inheritanceSources: Record<string, string[]>;
  allowedBranches: string[];
  allowedDepartments: string[];
  hasExplicitAssignments?: boolean;
  activeDelegations: PermissionDelegationRecord[];
}

export interface AccessSimulationRequest {
  userId: string;
  permission: string;
  branchId?: string;
  departmentId?: string;
  resourceType?: string;
  resourceId?: string;
  resourceOwnerUserId?: string;
  patientId?: string;
  resourceStatus?: string;
  employmentStatus?: string;
  simulateUtcHour?: number;
}

export interface AccessDecisionResult {
  allowed: boolean;
  decisionCode:
    | 'ALLOWED_SUPERADMIN'
    | 'ALLOWED_ROLE_OR_INHERITANCE'
    | 'ALLOWED_DIRECT_OVERRIDE'
    | 'ALLOWED_DELEGATION'
    | 'ALLOWED_BREAK_GLASS'
    | 'DENIED_UNAUTHENTICATED'
    | 'DENIED_EXPLICIT_USER_OVERRIDE'
    | 'DENIED_ABAC_POLICY'
    | 'DENIED_SCOPE_OR_RELATIONSHIP'
    | 'DENIED_MISSING_PERMISSION';
  reason: string;
  matchedRoles: string[];
  matchedRoleNames?: string[];
  inheritanceChain: string[];
  inheritanceChainNames?: string[];
  dataScopeApplied: DataScope;
  matchedOverrideId?: string;
  matchedDelegationId?: string;
  matchedAbacPolicy?: string;
  breakGlassSessionId?: string;
}
