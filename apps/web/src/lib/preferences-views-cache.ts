/**
 * @fileoverview User-Scoped Local Cache & Runtime Filter/View Persistence Helpers
 * @module lib/preferences-views-cache
 * @description
 * Stores read-through caches for Saved Table Views / Filter Presets and ephemeral
 * working state (`lastSelectedViewId`, `Remember last used` filter values) partitioned
 * strictly by `tenantId:userId` to avoid cross-user leaks on shared clinic terminals.
 */

import type { SavedTableView } from '@elovira/contracts';

const CACHE_PREFIX = 'elovira:views:v1';
const RUNTIME_PREFIX = 'elovira:runtime:v1';

function buildUserNamespace(tenantId: string | undefined, userId: string | undefined): string {
  const safeTenant = tenantId?.trim() || 'system';
  const safeUser = userId?.trim() || 'anonymous';
  return `${safeTenant}:${safeUser}`;
}

function buildViewCacheKey(tenantId: string | undefined, userId: string | undefined, moduleKey: string): string {
  return `${CACHE_PREFIX}:${buildUserNamespace(tenantId, userId)}:${moduleKey}`;
}

function buildRuntimeKey(tenantId: string | undefined, userId: string | undefined, moduleKey: string): string {
  return `${RUNTIME_PREFIX}:${buildUserNamespace(tenantId, userId)}:${moduleKey}`;
}

/** Reads locally cached SavedTableViews for instant zero-flash table initialization. */
export function readCachedViews(
  tenantId: string | undefined,
  userId: string | undefined,
  moduleKey: string,
): SavedTableView[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(buildViewCacheKey(tenantId, userId, moduleKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as SavedTableView[]) : [];
  } catch {
    return [];
  }
}

/** Persists a write-through copy of SavedTableViews scoped to the active user & tenant. */
export function writeCachedViews(
  tenantId: string | undefined,
  userId: string | undefined,
  moduleKey: string,
  views: SavedTableView[],
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(buildViewCacheKey(tenantId, userId, moduleKey), JSON.stringify(views));
  } catch {
    // Ignore quota or storage restriction failures cleanly
  }
}

export interface ModuleRuntimeState {
  lastViewId?: string | null;
  filterValues?: Record<string, unknown>;
}

/** Reads ephemeral workstation state (last active view / remembered filters) for a module. */
export function readModuleRuntimeState(
  tenantId: string | undefined,
  userId: string | undefined,
  moduleKey: string,
): ModuleRuntimeState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(buildRuntimeKey(tenantId, userId, moduleKey));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as ModuleRuntimeState)
      : {};
  } catch {
    return {};
  }
}

/** Updates ephemeral workstation state for a module cleanly without touching backend DB. */
export function writeModuleRuntimeState(
  tenantId: string | undefined,
  userId: string | undefined,
  moduleKey: string,
  patch: ModuleRuntimeState,
): void {
  if (typeof window === 'undefined') return;
  try {
    const prev = readModuleRuntimeState(tenantId, userId, moduleKey);
    const next: ModuleRuntimeState = { ...prev, ...patch };
    window.localStorage.setItem(buildRuntimeKey(tenantId, userId, moduleKey), JSON.stringify(next));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

/** Clears remembered working filters across modules when user prefers reset behavior. */
export function clearModuleRuntimeFilters(
  tenantId: string | undefined,
  userId: string | undefined,
  moduleKey: string,
): void {
  writeModuleRuntimeState(tenantId, userId, moduleKey, { filterValues: undefined });
}
