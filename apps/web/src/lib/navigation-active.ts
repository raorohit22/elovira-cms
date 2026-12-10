/**
 * @fileoverview Active Navigation Route Matching Helpers
 * @module lib/navigation-active
 */

import type { NavItem } from '@/types/navigation';

/** Evaluates whether an item route matches or owns the active pathname. */
export function isNavPathMatch(itemPath: string, pathname: string): boolean {
  if (itemPath === '/') return pathname === '/';
  if (pathname === itemPath) return true;
  if (pathname.startsWith(`${itemPath}/`)) return true;
  return false;
}

/** Recursively checks whether any child item matches the active pathname. */
export function hasActiveDescendant(items: readonly NavItem[], pathname: string): boolean {
  return items.some((child) => {
    if (child.path && isNavPathMatch(child.path, pathname)) return true;
    return child.children ? hasActiveDescendant(child.children, pathname) : false;
  });
}
