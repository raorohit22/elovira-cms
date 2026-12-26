/**
 * @fileoverview Canonical Module Route Remappers & Policy Resolution Helpers
 * @module config/module-routes
 */

import type { NavItem, NavSection } from '@/types/navigation';
import type { ModuleId } from './module-registry-types';
import {
  MODULE_ROOT_DEFAULTS,
  MODULE_ROUTE_ALIASES,
  type ModuleRouteAlias,
} from './module-route-aliases';

export { MODULE_ROOT_DEFAULTS, MODULE_ROUTE_ALIASES, type ModuleRouteAlias };

const CANONICAL_TO_ALIAS = new Map<string, ModuleRouteAlias>(
  MODULE_ROUTE_ALIASES.map((entry) => [entry.canonicalPath, entry]),
);

const MODULE_LEGACY_TO_CANONICAL = new Map<string, string>(
  MODULE_ROUTE_ALIASES.map((entry) => [`${entry.moduleId}::${entry.legacyPath}`, entry.canonicalPath]),
);

const ROOT_PATH_TO_MODULE = new Map<string, ModuleId>(
  (Object.keys(MODULE_ROOT_DEFAULTS) as ModuleId[])
    .filter((modId) => modId !== 'masters')
    .map((modId) => [`/${modId}`, modId]),
);

/** Resolves a canonical `/<module>/<submenu>` path back to its underlying legacy policy path. */
export function resolveCanonicalPolicyTarget(pathname: string): string | null {
  return CANONICAL_TO_ALIAS.get(pathname)?.legacyPath ?? null;
}

/** Returns the ModuleId when pathname is a direct `/<moduleId>` root path (excluding `/masters`). */
export function resolveModuleRootId(pathname: string): ModuleId | null {
  return ROOT_PATH_TO_MODULE.get(pathname) ?? null;
}

/** Converts a legacy NavItem path inside a specific module to its canonical `/<module>/<submenu>` URL. */
export function toModuleCanonicalPath(moduleId: ModuleId, path: string): string {
  if (path === '/' || moduleId === 'masters') return path;
  return MODULE_LEGACY_TO_CANONICAL.get(`${moduleId}::${path}`) ?? path;
}

function remapNavItem(moduleId: ModuleId, item: NavItem): NavItem {
  return {
    ...item,
    path: item.path ? toModuleCanonicalPath(moduleId, item.path) : undefined,
    children: item.children?.map((child) => remapNavItem(moduleId, child)),
  };
}

/** Remaps module sidebar sections so every link targets `/<moduleId>/<submenu>`. */
export function remapModuleSectionsToCanonicalRoutes(
  moduleId: ModuleId,
  sections: readonly NavSection[],
): NavSection[] {
  if (moduleId === 'masters') return [...sections];
  return sections.map((section) => ({
    ...section,
    items: section.items.map((item) => remapNavItem(moduleId, item)),
  }));
}
