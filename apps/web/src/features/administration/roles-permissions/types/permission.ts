/**
 * @file permission.ts
 * @description Pure TypeScript models for Role Permissions matrix matching permissions.html.
 *
 * Implements:
 * - ModulePermissionItem representing individual module permissions (create, edit, delete, view)
 * - PermissionSectionGroup representing functional sections (Clinic, Hrm, Finance & Accounts, Administration)
 * - RolePermissionsState for reactive state updates
 *
 * @module features/administration/roles-permissions/types/permission
 */

export type PermissionAction = "create" | "edit" | "delete" | "view";

export interface ModulePermissionItem {
  id: string;
  module: string;
  create: boolean;
  edit: boolean;
  delete: boolean;
  view: boolean;
}

export interface PermissionSectionGroup {
  id: string;
  title: string;
  modules: ModulePermissionItem[];
}

export type RolePermissionsMap = Record<string, PermissionSectionGroup[]>;
