/**
 * @file role.ts
 * @description Enterprise TypeScript models for Roles & Permissions matching roles-and-permissions.html.
 *
 * Implements:
 * - Role status types (Active, Inactive)
 * - Role entity definition
 * - Form payloads for creating and updating roles
 *
 * @module features/administration/roles-permissions/types/role
 */

export type RoleStatus = "Active" | "Inactive";

export interface RoleItem {
  id: string;
  name: string;
  createdOn: string;
  status: RoleStatus;
  isSystem?: boolean;
}

export interface RoleFormData {
  name: string;
  status?: RoleStatus;
}
