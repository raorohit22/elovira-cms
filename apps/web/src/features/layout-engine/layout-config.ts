/**
 * @fileoverview Centralized Enterprise Layout Engine Configuration, Normalization & Geometry
 * @module features/layout-engine/layout-config
 * @description
 * Single source of truth for Elovira application shell configuration, layout bounds,
 * preference sanitization/fallback rules, and deterministic shell geometry calculations
 * across all five enterprise layout modes without runtime layout shifts.
 */

export type LayoutMode = 'default' | 'mini' | 'hidden' | 'full-width' | 'horizontal';

export type NavDensity = 'compact' | 'comfortable' | 'spacious';

export type GroupExpansionMode = 'multi' | 'accordion';

export const VALID_LAYOUT_MODES: readonly LayoutMode[] = [
  'default',
  'mini',
  'hidden',
  'full-width',
  'horizontal',
] as const;

export const VALID_NAV_DENSITIES: readonly NavDensity[] = [
  'compact',
  'comfortable',
  'spacious',
] as const;

export const VALID_GROUP_EXPANSION_MODES: readonly GroupExpansionMode[] = [
  'multi',
  'accordion',
] as const;

export const SIDEBAR_WIDTH_BOUNDS = {
  min: 240,
  max: 320,
  step: 4,
  default: 276,
} as const;

export const COMPACT_SIDEBAR_WIDTH_BOUNDS = {
  min: 64,
  max: 88,
  step: 2,
  default: 70,
} as const;

export interface LayoutPreferences {
  layoutMode: LayoutMode;
  sidebarWidth: number;
  compactSidebarWidth: number;
  miniHoverExpand: boolean;
  stickyHeader: boolean;
  fullWidthWorkspace: boolean;
  groupExpansionMode: GroupExpansionMode;
  rememberExpandedGroups: boolean;
  navDensity: NavDensity;
  showNavIcons: boolean;
  showNavBadges: boolean;
}

export const DEFAULT_LAYOUT_PREFERENCES: LayoutPreferences = {
  layoutMode: 'default',
  sidebarWidth: SIDEBAR_WIDTH_BOUNDS.default,
  compactSidebarWidth: COMPACT_SIDEBAR_WIDTH_BOUNDS.default,
  miniHoverExpand: true,
  stickyHeader: true,
  fullWidthWorkspace: false,
  groupExpansionMode: 'multi',
  rememberExpandedGroups: true,
  navDensity: 'comfortable',
  showNavIcons: true,
  showNavBadges: true,
};

export interface ShellGeometryInput {
  layoutMode: LayoutMode;
  desktopSidebarCollapsed: boolean;
  sidebarHovered: boolean;
  miniHoverExpand: boolean;
  fullWidthWorkspace: boolean;
  sidebarWidth: number;
  compactSidebarWidth: number;
}

export interface ShellGeometry {
  navigationKind: 'vertical' | 'hidden-drawer' | 'horizontal';
  hasDesktopSidebar: boolean;
  isDesktopSidebarRail: boolean;
  isOverlayExpanded: boolean;
  desktopWorkspaceMarginPx: number;
  desktopAsideWidthPx: number;
  showHeaderDrawerButton: boolean;
  showHeaderCollapseButton: boolean;
  isFullWidthWorkspace: boolean;
}

/** Type guard verifying whether an arbitrary value matches a supported `LayoutMode`. */
export function isValidLayoutMode(value: unknown): value is LayoutMode {
  return typeof value === 'string' && (VALID_LAYOUT_MODES as readonly string[]).includes(value);
}

/** Clamps numeric preferences within configured bounds and falls back when invalid. */
export function clampNumericPreference(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.round(value)));
}

/** Resolves any incoming layout preference object safely with fallback normalization. */
export function normalizeLayoutPreferences(raw: unknown): LayoutPreferences {
  const input =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  const layoutMode: LayoutMode = isValidLayoutMode(input.layoutMode)
    ? input.layoutMode
    : DEFAULT_LAYOUT_PREFERENCES.layoutMode;

  const navDensity: NavDensity =
    typeof input.navDensity === 'string' &&
    (VALID_NAV_DENSITIES as readonly string[]).includes(input.navDensity)
      ? (input.navDensity as NavDensity)
      : DEFAULT_LAYOUT_PREFERENCES.navDensity;

  const groupExpansionMode: GroupExpansionMode =
    typeof input.groupExpansionMode === 'string' &&
    (VALID_GROUP_EXPANSION_MODES as readonly string[]).includes(input.groupExpansionMode)
      ? (input.groupExpansionMode as GroupExpansionMode)
      : DEFAULT_LAYOUT_PREFERENCES.groupExpansionMode;

  return {
    layoutMode,
    sidebarWidth: clampNumericPreference(
      input.sidebarWidth,
      SIDEBAR_WIDTH_BOUNDS.min,
      SIDEBAR_WIDTH_BOUNDS.max,
      SIDEBAR_WIDTH_BOUNDS.default,
    ),
    compactSidebarWidth: clampNumericPreference(
      input.compactSidebarWidth,
      COMPACT_SIDEBAR_WIDTH_BOUNDS.min,
      COMPACT_SIDEBAR_WIDTH_BOUNDS.max,
      COMPACT_SIDEBAR_WIDTH_BOUNDS.default,
    ),
    miniHoverExpand:
      typeof input.miniHoverExpand === 'boolean'
        ? input.miniHoverExpand
        : DEFAULT_LAYOUT_PREFERENCES.miniHoverExpand,
    stickyHeader:
      typeof input.stickyHeader === 'boolean'
        ? input.stickyHeader
        : DEFAULT_LAYOUT_PREFERENCES.stickyHeader,
    fullWidthWorkspace:
      typeof input.fullWidthWorkspace === 'boolean'
        ? input.fullWidthWorkspace
        : DEFAULT_LAYOUT_PREFERENCES.fullWidthWorkspace,
    groupExpansionMode,
    rememberExpandedGroups:
      typeof input.rememberExpandedGroups === 'boolean'
        ? input.rememberExpandedGroups
        : DEFAULT_LAYOUT_PREFERENCES.rememberExpandedGroups,
    navDensity,
    showNavIcons:
      typeof input.showNavIcons === 'boolean'
        ? input.showNavIcons
        : DEFAULT_LAYOUT_PREFERENCES.showNavIcons,
    showNavBadges:
      typeof input.showNavBadges === 'boolean'
        ? input.showNavBadges
        : DEFAULT_LAYOUT_PREFERENCES.showNavBadges,
  };
}

/** Validates persisted expanded group ID lists and removes duplicates/non-strings. */
export function normalizeExpandedGroupIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && item.trim().length > 0) {
      unique.add(item);
    }
  }
  return Array.from(unique);
}

/**
 * Computes deterministic desktop shell dimensions, margin reservations, and navigation triggers.
 * Hover expansion never alters `desktopWorkspaceMarginPx`, preventing horizontal content shifts.
 */
export function resolveShellGeometry(input: ShellGeometryInput): ShellGeometry {
  const sidebarWidth = clampNumericPreference(
    input.sidebarWidth,
    SIDEBAR_WIDTH_BOUNDS.min,
    SIDEBAR_WIDTH_BOUNDS.max,
    SIDEBAR_WIDTH_BOUNDS.default,
  );
  const compactSidebarWidth = clampNumericPreference(
    input.compactSidebarWidth,
    COMPACT_SIDEBAR_WIDTH_BOUNDS.min,
    COMPACT_SIDEBAR_WIDTH_BOUNDS.max,
    COMPACT_SIDEBAR_WIDTH_BOUNDS.default,
  );

  if (input.layoutMode === 'horizontal') {
    return {
      navigationKind: 'horizontal',
      hasDesktopSidebar: false,
      isDesktopSidebarRail: false,
      isOverlayExpanded: false,
      desktopWorkspaceMarginPx: 0,
      desktopAsideWidthPx: sidebarWidth,
      showHeaderDrawerButton: true,
      showHeaderCollapseButton: false,
      isFullWidthWorkspace: input.fullWidthWorkspace,
    };
  }

  if (input.layoutMode === 'hidden') {
    return {
      navigationKind: 'hidden-drawer',
      hasDesktopSidebar: false,
      isDesktopSidebarRail: false,
      isOverlayExpanded: false,
      desktopWorkspaceMarginPx: 0,
      desktopAsideWidthPx: sidebarWidth,
      showHeaderDrawerButton: true,
      showHeaderCollapseButton: false,
      isFullWidthWorkspace: input.fullWidthWorkspace,
    };
  }

  const isMiniMode = input.layoutMode === 'mini';
  const isFullWidthMode = input.layoutMode === 'full-width';
  const isRail = isMiniMode || input.desktopSidebarCollapsed;
  const isOverlayExpanded = isRail && input.miniHoverExpand && input.sidebarHovered;
  const desktopWorkspaceMarginPx = isRail ? compactSidebarWidth : sidebarWidth;

  return {
    navigationKind: 'vertical',
    hasDesktopSidebar: true,
    isDesktopSidebarRail: isRail,
    isOverlayExpanded,
    desktopWorkspaceMarginPx,
    desktopAsideWidthPx: isOverlayExpanded ? sidebarWidth : desktopWorkspaceMarginPx,
    showHeaderDrawerButton: true,
    showHeaderCollapseButton: !isMiniMode,
    isFullWidthWorkspace: isFullWidthMode || input.fullWidthWorkspace,
  };
}
