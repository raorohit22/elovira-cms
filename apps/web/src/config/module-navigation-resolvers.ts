/**
 * @fileoverview Pure RBAC, URL-Synchronization & Dynamic Sidebar Resolvers for Enterprise Modules
 * @module config/module-navigation-resolvers
 */

import type { MasterRegistryResponse } from '@elovira/contracts';
import type { NavItem, NavSection } from '@/types/navigation';
import { filterNavigationSections } from '@/lib/navigation-filter';
import {
  hasAllPermissions,
  hasAnyPermission,
  type PermissionSubject,
} from '@/lib/permissions';
import { isNavPathMatch } from '@/lib/navigation-active';
import {
  resolveMasterEntryAnimatedIconKey,
  resolveNavAnimatedIconKey,
} from './animated-icon-map';
import {
  MODULE_ROUTE_ALIASES,
  remapModuleSectionsToCanonicalRoutes,
  toModuleCanonicalPath,
} from './module-routes';
import { NAVIGATION_REGISTRY } from './navigation';
import {
  APP_MODULE_REGISTRY,
  MODULE_CATEGORIES,
  MODULE_MAP,
  type AppModuleDefinition,
  type ModuleCategoryMeta,
  type ModuleId,
} from './module-registry';

export interface AuthorizedModuleCategoryGroup {
  readonly category: ModuleCategoryMeta;
  readonly modules: readonly AppModuleDefinition[];
}

/** Routes that belong to global self-service/workspace and preserve whichever module is active. */
const STICKY_SHARED_PATHS: readonly string[] = [
  '/',
  '/profile',
  '/profile-settings',
  '/appearance-settings',
  '/security-settings',
  '/notifications',
  '/notifications-settings',
  '/privacy-policy',
  '/terms-and-conditions',
];

function isStickySharedPath(pathname: string): boolean {
  const clean = pathname.split('?')[0].split('#')[0] || '/';
  if (clean === '/') return true;
  return STICKY_SHARED_PATHS.some((prefix) => prefix !== '/' && isNavPathMatch(prefix, clean));
}

/** Evaluates whether the subject is permitted to see and enter a module tile. */
export function canAccessModule(
  mod: AppModuleDefinition,
  user: PermissionSubject | null,
): boolean {
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  const checkMode = mod.permissionMode ?? 'any';
  const reqs = mod.requiredPermissions;
  const matched =
    checkMode === 'all'
      ? hasAllPermissions(reqs, user)
      : hasAnyPermission(reqs, user);
  if (!matched) return false;
  // Also require at least one visible operational link beyond the Dashboard overview
  if (mod.id === 'masters') return true;
  const filtered = filterNavigationSections(mod.sections, user);
  return filtered.some((sec) => sec.id !== `${mod.id}_overview` && sec.items.length > 0);
}

/** Returns all modules the user has permission to access, preserving registry order. */
export function getAuthorizedModules(user: PermissionSubject | null): AppModuleDefinition[] {
  return APP_MODULE_REGISTRY.filter((mod) => canAccessModule(mod, user));
}

/** Groups authorized modules into ordered categories and optionally filters by keyword query. */
export function getAuthorizedModuleCategories(
  user: PermissionSubject | null,
  searchQuery = '',
): AuthorizedModuleCategoryGroup[] {
  const authorized = getAuthorizedModules(user);
  const query = searchQuery.trim().toLowerCase();

  return [...MODULE_CATEGORIES]
    .sort((a, b) => a.order - b.order)
    .map((category) => {
      const modules = authorized.filter((mod) => {
        if (mod.category !== category.id) return false;
        if (!query) return true;
        return (
          mod.title.toLowerCase().includes(query) ||
          mod.shortDescription.toLowerCase().includes(query) ||
          category.label.toLowerCase().includes(query) ||
          hasSubmenuMatch(mod.sections, query)
        );
      });
      return { category, modules };
    })
    .filter((group) => group.modules.length > 0);
}

function hasSubmenuMatch(sections: readonly NavSection[], query: string): boolean {
  for (const sec of sections) {
    for (const item of sec.items) {
      if (item.title.toLowerCase().includes(query)) return true;
      if (item.children?.some((child) => child.title.toLowerCase().includes(query))) return true;
    }
  }
  return false;
}

/** Picks the user's primary operational module when logging in at `/`. */
export function getDefaultModuleForUser(user: PermissionSubject | null): ModuleId | null {
  const authorized = getAuthorizedModules(user);
  if (authorized.length === 0) return null;

  if (!user?.isSuperAdmin) {
    const preferredOrder: ModuleId[] = ['opd', 'pharmacy', 'laboratory', 'registrations'];
    for (const candidate of preferredOrder) {
      const match = authorized.find((m) => m.id === candidate);
      if (match) return match.id;
    }
  }
  return authorized[0].id;
}

/** Scores canonical aliases (Tier 1), legacy routePrefixes (Tier 2), and /<moduleId> prefix (Tier 3). */
function getModulePrefixScore(mod: AppModuleDefinition, pathname: string): number {
  let best = -1;
  for (const alias of MODULE_ROUTE_ALIASES) {
    if (alias.moduleId === mod.id && isNavPathMatch(alias.canonicalPath, pathname)) {
      best = Math.max(best, 3000 + alias.canonicalPath.length);
    }
  }
  for (const prefix of mod.routePrefixes) {
    if (isNavPathMatch(prefix, pathname)) {
      best = Math.max(best, 2000 + prefix.length);
    }
  }
  const canonicalPrefix = `/${mod.id}`;
  if (isNavPathMatch(canonicalPrefix, pathname)) {
    best = Math.max(best, 1000 + canonicalPrefix.length);
  }
  return best;
}

/** Fallback match over leaf NavItem paths when no explicit `routePrefixes` matched. */
function getModuleItemScore(mod: AppModuleDefinition, pathname: string): number {
  let best = -1;
  const walk = (items: readonly NavItem[]) => {
    for (const item of items) {
      if (item.path && item.path !== '/' && isNavPathMatch(item.path, pathname) && item.path.length > best) {
        best = item.path.length;
      }
      if (item.children) walk(item.children);
    }
  };
  for (const sec of mod.sections) walk(sec.items);
  return best;
}

/** Resolves the active module ID from the current URL pathname (sticky on shared `/` or self-service routes). */
export function resolveModuleForPath(
  pathname: string,
  currentModuleId: ModuleId | null,
  user: PermissionSubject | null,
): ModuleId | null {
  const authorized = getAuthorizedModules(user);
  if (authorized.length === 0) return null;

  const isCurrentAllowed = currentModuleId ? authorized.some((m) => m.id === currentModuleId) : false;
  if (isStickySharedPath(pathname)) {
    return isCurrentAllowed ? currentModuleId : getDefaultModuleForUser(user);
  }

  let bestModule: ModuleId | null = null;
  let bestScore = -1;
  for (const mod of authorized) {
    const prefixScore = getModulePrefixScore(mod, pathname);
    const score = prefixScore >= 0 ? prefixScore : getModuleItemScore(mod, pathname);
    if (score > bestScore || (score >= 0 && score === bestScore && mod.id === currentModuleId)) {
      bestScore = score;
      bestModule = mod.id;
    }
  }
  if (bestModule) return bestModule;
  return isCurrentAllowed ? currentModuleId : getDefaultModuleForUser(user);
}

/** Resolves the safest accessible canonical landing route when clicking a module tile in ModulesDrawer. */
export function resolveModuleLandingRoute(
  mod: AppModuleDefinition,
  user: PermissionSubject | null,
): string {
  if (mod.id === 'masters') return '/masters';
  const filtered = remapModuleSectionsToCanonicalRoutes(
    mod.id,
    filterNavigationSections(mod.sections, user),
  );
  const nonOverview = filtered.filter((s) => s.id !== `${mod.id}_overview`);
  const candidates: string[] = [];

  const collect = (items: readonly NavItem[]) => {
    for (const item of items) {
      if (item.path) candidates.push(item.path);
      if (item.children) collect(item.children);
    }
  };
  for (const sec of nonOverview) collect(sec.items);

  const canonicalDefault = toModuleCanonicalPath(mod.id, mod.defaultRoute);
  if (candidates.includes(canonicalDefault)) return canonicalDefault;
  return candidates[0] ?? canonicalDefault;
}

/** Builds categorized dynamic NavSections for Masters from `/masters/registry` payload. */
export function buildDynamicMastersSections(
  registry?: MasterRegistryResponse,
): NavSection[] {
  const baseOverview: NavSection = {
    id: 'mst_overview',
    sectionTitle: 'Overview',
    items: [
      ...(MODULE_MAP.get('masters')?.sections[0]?.items ?? []),
    ],
  };

  if (!registry || registry.categories.length === 0) {
    return [baseOverview];
  }

  const categoryItems: NavItem[] = registry.categories.map((group) => ({
    id: `mst_grp_${group.category}`,
    title: group.label,
    icon: resolveNavAnimatedIconKey({ id: `mst_grp_${group.category}` }),
    accessPolicy: 'authenticated',
    children: group.items.map((entry) => ({
      id: `mst_item_${entry.key}`,
      title: entry.name,
      path: entry.route,
      icon: resolveMasterEntryAnimatedIconKey(entry.key) ?? 'masters',
      badge: entry.itemCount > 0 ? String(entry.itemCount) : undefined,
      accessPolicy: 'authenticated',
    })),
  }));

  return [
    baseOverview,
    {
      id: 'mst_catalogs',
      sectionTitle: 'Master Catalogs',
      items: categoryItems,
    },
  ];
}

/**
 * Resolves final NavSections rendered by `Sidebar` & `HorizontalNav`.
 * Falls back cleanly to `NAVIGATION_REGISTRY` when the subject has no module access (e.g., Patient/Member).
 */
export function resolveModuleSidebarSections(
  activeModuleId: ModuleId | null,
  user: PermissionSubject | null,
  masterRegistry?: MasterRegistryResponse,
): NavSection[] {
  const resolvedId = activeModuleId ?? getDefaultModuleForUser(user);
  if (!resolvedId) {
    return filterNavigationSections(NAVIGATION_REGISTRY, user);
  }
  const mod = MODULE_MAP.get(resolvedId);
  if (!mod || !canAccessModule(mod, user)) {
    const fallbackId = getDefaultModuleForUser(user);
    if (!fallbackId) return filterNavigationSections(NAVIGATION_REGISTRY, user);
    return resolveModuleSidebarSections(fallbackId, user, masterRegistry);
  }

  if (mod.id === 'masters') {
    return buildDynamicMastersSections(masterRegistry);
  }
  return remapModuleSectionsToCanonicalRoutes(
    mod.id,
    filterNavigationSections(mod.sections, user),
  );
}
