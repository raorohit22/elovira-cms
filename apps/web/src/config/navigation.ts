/**
 * @fileoverview Single Centralized Navigation Registry
 * @module config/navigation
 * @description
 * Exports the unified permission-driven navigation registry consumed identically
 * by both vertical (`Sidebar`) and horizontal (`HorizontalNav`) application shells.
 * All legacy hardcoded portal sidebars and demo template menus have been removed.
 */

import type { NavItem, NavSection } from '@/types/navigation';
import { CLINICAL_NAVIGATION_SECTIONS } from './navigation-sections-clinical';
import { ADMIN_NAVIGATION_SECTIONS } from './navigation-sections-admin';

export type { NavAccessPolicy, NavItem, NavSection } from '@/types/navigation';

/**
 * Authoritative application navigation registry filtered dynamically by effective permissions.
 */
export const NAVIGATION_REGISTRY: readonly NavSection[] = [
  ...CLINICAL_NAVIGATION_SECTIONS,
  ...ADMIN_NAVIGATION_SECTIONS,
];

/** Flattens every leaf/parent path entry in the unified navigation registry. */
export function flattenNavigationItems(sections: readonly NavSection[]): NavItem[] {
  const collected: NavItem[] = [];
  const visit = (items: readonly NavItem[]) => {
    for (const item of items) {
      collected.push(item);
      if (item.children?.length) {
        visit(item.children);
      }
    }
  };
  for (const section of sections) {
    visit(section.items);
  }
  return collected;
}
