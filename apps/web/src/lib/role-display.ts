/**
 * @fileoverview Dynamic Database Role Name Resolution & Display Utilities
 * @module lib/role-display
 * @description
 * Formats user and policy role labels exclusively from database-backed
 * `roleDetails` (`roles.name`) and live role catalog records. Never embeds
 * hardcoded role-ID-to-name maps and never exposes internal technical role
 * identifiers (`role_*`) in standard UI surfaces.
 */

import type { RoleSummaryDto } from '@elovira/contracts';

/** Minimal role-bearing subject shape accepted across auth, IAM, and UI layers. */
export interface RoleDisplaySubject {
  roles?: readonly string[] | null;
  roleDetails?: ReadonlyArray<Pick<RoleSummaryDto, 'id' | 'name'> & { code?: string; isSystem?: boolean }> | null;
}

/** Minimal role catalog record returned by `/iam/roles` or `/iam/roles/extended`. */
export interface RoleCatalogEntry {
  id: string;
  code?: string;
  name: string;
  isSystem?: boolean;
}

const TECHNICAL_ROLE_ID_PATTERN = /^role_[a-z0-9_]+$/i;

/** Returns true when a raw token matches an internal technical role identifier/code (`role_*`). */
export function isTechnicalRoleIdentifier(value: string): boolean {
  return TECHNICAL_ROLE_ID_PATTERN.test(value.trim());
}

/** Extracts normalized role presentation records from a user/session payload. */
export function getUserRoleDetails(subject?: RoleDisplaySubject | null): RoleSummaryDto[] {
  if (!subject?.roleDetails || !Array.isArray(subject.roleDetails)) {
    return [];
  }
  const seen = new Set<string>();
  const normalized: RoleSummaryDto[] = [];
  for (const item of subject.roleDetails) {
    const name = typeof item?.name === 'string' ? item.name.trim() : '';
    const id = typeof item?.id === 'string' ? item.id.trim() : '';
    if (!name || !id || seen.has(id)) continue;
    seen.add(id);
    normalized.push({
      id,
      code: typeof item.code === 'string' && item.code.trim() ? item.code.trim() : id,
      name,
      isSystem: typeof item.isSystem === 'boolean' ? item.isSystem : undefined,
    });
  }
  return normalized;
}

/**
 * Resolves deduplicated human-readable database role names for a user or member.
 * Prefers backend-enriched `roleDetails`, then optional fetched DB `rolesCatalog`,
 * and suppresses raw technical `role_*` identifiers.
 */
export function getDisplayRoleNames(
  subject?: RoleDisplaySubject | null,
  rolesCatalog?: ReadonlyArray<RoleCatalogEntry>,
): string[] {
  const details = getUserRoleDetails(subject);
  if (details.length > 0) {
    return Array.from(new Set(details.map((detail) => detail.name)));
  }

  return resolveRoleTokensToNames(subject?.roles ?? undefined, undefined, rolesCatalog);
}

/** Joins resolved database role names into a comma-separated display string. */
export function formatUserRolesLabel(
  subject?: RoleDisplaySubject | null,
  fallback = 'Staff',
  rolesCatalog?: ReadonlyArray<RoleCatalogEntry>,
): string {
  const names = getDisplayRoleNames(subject, rolesCatalog);
  return names.length > 0 ? names.join(', ') : fallback;
}

/** Returns the highest-priority resolved database role name or the provided fallback. */
export function getPrimaryRoleLabel(
  subject?: RoleDisplaySubject | null,
  fallback = 'Staff',
  rolesCatalog?: ReadonlyArray<RoleCatalogEntry>,
): string {
  const names = getDisplayRoleNames(subject, rolesCatalog);
  return names[0] || fallback;
}

/**
 * Resolves arbitrary role ID/name arrays (policies, audit views, simulator results)
 * to authoritative database role names using backend `roleNames` or a live catalog.
 */
export function resolveRoleTokensToNames(
  tokens?: readonly (string | null | undefined)[] | null,
  authoritativeNames?: readonly (string | null | undefined)[] | null,
  rolesCatalog?: ReadonlyArray<RoleCatalogEntry>,
): string[] {
  if (authoritativeNames && authoritativeNames.length > 0) {
    const clean = authoritativeNames.map((n) => (typeof n === 'string' ? n.trim() : '')).filter(Boolean);
    if (clean.length > 0) return Array.from(new Set(clean));
  }

  if (!tokens || tokens.length === 0) return [];

  const catalogByToken = new Map<string, string>();
  if (rolesCatalog) {
    for (const entry of rolesCatalog) {
      catalogByToken.set(entry.id, entry.name);
      if (entry.code) catalogByToken.set(entry.code, entry.name);
      catalogByToken.set(entry.name.toLowerCase(), entry.name);
    }
  }

  const resolved: string[] = [];
  for (const raw of tokens) {
    const token = typeof raw === 'string' ? raw.trim() : '';
    if (!token) continue;
    const fromCatalog = catalogByToken.get(token) || catalogByToken.get(token.toLowerCase());
    if (fromCatalog) {
      resolved.push(fromCatalog);
      continue;
    }
    if (!isTechnicalRoleIdentifier(token)) {
      resolved.push(token);
    }
  }

  return Array.from(new Set(resolved));
}
