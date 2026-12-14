/**
 * @file role.ts
 * @description Enterprise TypeScript models for Dynamic Roles, Inheritance & Governance.
 *
 * @module features/administration/roles-permissions/types/role
 */

import type { RoleInheritanceSpec, DataScope } from "@/lib/hooks/use-enterprise-iam";

export type RoleStatus = "Active" | "Inactive";

export interface RoleItem {
  id: string;
  name: string;
  description?: string;
  createdOn: string;
  status: RoleStatus;
  isSystem?: boolean;
  isActive?: boolean;
  landingRoute?: string;
  assignedUserCount?: number;
  inheritedParents?: RoleInheritanceSpec[];
  permissions?: string[];
  permissionScopes?: Record<string, DataScope>;
}

export interface RoleFormData {
  name: string;
  description?: string;
  status?: RoleStatus;
}
