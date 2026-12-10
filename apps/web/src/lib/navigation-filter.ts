/**
 * @fileoverview Fail-Closed Recursive Navigation Filtering Engine
 * @module lib/navigation-filter
 * @description
 * Filters the unified navigation registry strictly using the authenticated user's
 * effective permissions. Unmapped items fail closed (`false`), empty nested parents
 * collapse out, and empty sections are removed cleanly.
 */

import type { NavItem, NavSection } from '@/types/navigation';
import {
  hasAllPermissions,
  hasAnyPermission,
  hasAnyRole,
  type PermissionSubject,
} from '@/lib/permissions';

function passesRoleConstraints(
  item: { requiredRoles?: readonly string[]; excludeRoles?: readonly string[] },
  user: PermissionSubject,
): boolean {
  if (item.excludeRoles && item.excludeRoles.length > 0 && hasAnyRole(item.excludeRoles, user)) {
    return false;
  }
  if (item.requiredRoles && item.requiredRoles.length > 0 && !user.isSuperAdmin) {
    if (!hasAnyRole(item.requiredRoles, user)) {
      return false;
    }
  }
  return true;
}

function passesPermissionConstraints(
  item: {
    accessPolicy?: NavItem['accessPolicy'];
    requiredPermissions?: readonly string[];
    permissionMode?: 'all' | 'any';
  },
  user: PermissionSubject,
): boolean {
  if (item.accessPolicy === 'public' || item.accessPolicy === 'authenticated') {
    return true;
  }

  const perms = item.requiredPermissions;
  if (!perms || perms.length === 0) {
    // Strict Default-Deny: unmapped menu entries are never exposed
    return false;
  }

  return item.permissionMode === 'any'
    ? hasAnyPermission(perms, user)
    : hasAllPermissions(perms, user);
}

/**
 * Recursively evaluates a list of navigation items against user effective permissions.
 */
export function filterNavItems(
  items: readonly NavItem[],
  user: PermissionSubject | null,
): NavItem[] {
  const result: NavItem[] = [];

  for (const item of items) {
    if (!user && item.accessPolicy !== 'public') {
      continue;
    }
    if (user && !passesRoleConstraints(item, user)) {
      continue;
    }

    if (item.children && item.children.length > 0) {
      const visibleChildren = filterNavItems(item.children, user);
      if (visibleChildren.length === 0) {
        continue;
      }
      // If the parent explicitly restricts permissions beyond child requirements, check it too
      if (item.requiredPermissions && item.requiredPermissions.length > 0 && user) {
        if (!passesPermissionConstraints(item, user)) {
          continue;
        }
      }
      result.push({ ...item, children: visibleChildren });
      continue;
    }

    if (user ? passesPermissionConstraints(item, user) : item.accessPolicy === 'public') {
      result.push(item);
    }
  }

  return result;
}

/**
 * Filters navigation sections and removes sections with zero authorized items.
 */
export function filterNavigationSections(
  sections: readonly NavSection[],
  user: PermissionSubject | null,
): NavSection[] {
  const visible: NavSection[] = [];

  for (const section of sections) {
    if (!user && section.accessPolicy !== 'public') {
      continue;
    }
    if (user && section.requiredRoles?.length && !user.isSuperAdmin && !hasAnyRole(section.requiredRoles, user)) {
      continue;
    }
    if (user && section.requiredPermissions?.length && !hasAllPermissions(section.requiredPermissions, user)) {
      continue;
    }
    const items = filterNavItems(section.items, user);
    if (items.length > 0) {
      visible.push({ ...section, items });
    }
  }

  return visible;
}
