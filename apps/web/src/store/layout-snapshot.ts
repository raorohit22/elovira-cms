/**
 * @fileoverview Pure Snapshot Normalization Helpers for Layout Store Persistence
 * @module store/layout-snapshot
 */

import {
  normalizeLayoutPreferences,
  type LayoutMode,
  type LayoutPreferences,
} from '@/features/layout-engine/layout-config';
import {
  DEFAULT_APPEARANCE_PREFERENCES,
  normalizeContentDensity,
  normalizeDashboardDensity,
  normalizeDefaultFilterBehavior,
  normalizeDefaultPageSize,
  normalizePageWidthMode,
  normalizeSidebarColor,
  normalizeTableRowDensity,
  normalizeToolbarMode,
  normalizeTopbarColor,
  type PersistedAppearancePreferences,
  type ResolvedThemeMode,
} from '@/lib/appearance-runtime';

export interface PersistedSlice extends PersistedAppearancePreferences {
  expandedNavGroups: string[];
}

export interface LayoutState extends PersistedSlice {
  resolvedTheme: ResolvedThemeMode;
  drawerOpen: boolean;
  desktopSidebarCollapsed: boolean;
  sidebarHovered: boolean;

  setThemeMode: (mode: PersistedAppearancePreferences['themeMode']) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  setSidebarColor: (color: PersistedAppearancePreferences['sidebarColor']) => void;
  setTopbarColor: (color: PersistedAppearancePreferences['topbarColor']) => void;
  setThemeColor: (color: PersistedAppearancePreferences['themeColor']) => void;
  setContentDensity: (density: PersistedAppearancePreferences['contentDensity']) => void;
  setTableRowDensity: (density: PersistedAppearancePreferences['tableRowDensity']) => void;
  setDefaultPageSize: (size: PersistedAppearancePreferences['defaultPageSize']) => void;
  setPageWidthMode: (mode: PersistedAppearancePreferences['pageWidthMode']) => void;
  setDefaultFilterBehavior: (behavior: PersistedAppearancePreferences['defaultFilterBehavior']) => void;
  setDashboardDensity: (density: PersistedAppearancePreferences['dashboardDensity']) => void;
  setToolbarMode: (mode: PersistedAppearancePreferences['toolbarMode']) => void;
  setBorderRadius: (radius: PersistedAppearancePreferences['borderRadius']) => void;
  setReducedMotion: (motion: PersistedAppearancePreferences['reducedMotion']) => void;
  setHighContrast: (enabled: boolean) => void;
  setFontScale: (scale: PersistedAppearancePreferences['fontScale']) => void;
  setSidebarWidth: (width: number) => void;
  setCompactSidebarWidth: (width: number) => void;
  setMiniHoverExpand: (enabled: boolean) => void;
  setStickyHeader: (sticky: boolean) => void;
  setFullWidthWorkspace: (enabled: boolean) => void;
  setGroupExpansionMode: (mode: LayoutPreferences['groupExpansionMode']) => void;
  setRememberExpandedGroups: (remember: boolean) => void;
  setNavDensity: (density: LayoutPreferences['navDensity']) => void;
  setShowNavIcons: (show: boolean) => void;
  setShowNavBadges: (show: boolean) => void;
  setDrawerOpen: (open: boolean) => void;
  toggleDrawer: () => void;
  setDesktopSidebarCollapsed: (collapsed: boolean) => void;
  toggleDesktopCollapse: () => void;
  setSidebarHovered: (hovered: boolean) => void;
  toggleNavGroup: (groupId: string) => void;
  setExpandedNavGroups: (groupIds: string[]) => void;
  refreshResolvedTheme: () => void;
  hydratePreferences: (prefs: Partial<PersistedAppearancePreferences>) => void;
  resetTheme: (overrides?: Partial<PersistedAppearancePreferences>) => void;
}

export const INITIAL_PERSISTED_SLICE: PersistedSlice = {
  ...DEFAULT_APPEARANCE_PREFERENCES,
  expandedNavGroups: [],
};

/** Validates and completes an arbitrary store state into a safe `PersistedAppearancePreferences` snapshot. */
export function buildPersistedSnapshot(
  state: Partial<PersistedAppearancePreferences>,
): PersistedAppearancePreferences {
  const layout: LayoutPreferences = normalizeLayoutPreferences(state);
  const pageWidthMode =
    layout.layoutMode === 'full-width'
      ? 'full-width'
      : normalizePageWidthMode(state.pageWidthMode, layout.fullWidthWorkspace);
  return {
    ...layout,
    layoutMode: layout.layoutMode as LayoutMode,
    fullWidthWorkspace: layout.layoutMode === 'full-width' || pageWidthMode === 'full-width',
    themeMode:
      state.themeMode === 'dark' || state.themeMode === 'system' ? state.themeMode : 'light',
    sidebarColor: normalizeSidebarColor(state.sidebarColor),
    topbarColor: normalizeTopbarColor(state.topbarColor),
    themeColor: state.themeColor ?? DEFAULT_APPEARANCE_PREFERENCES.themeColor,
    contentDensity: normalizeContentDensity(state.contentDensity),
    tableRowDensity: normalizeTableRowDensity(state.tableRowDensity),
    defaultPageSize: normalizeDefaultPageSize(state.defaultPageSize),
    pageWidthMode,
    defaultFilterBehavior: normalizeDefaultFilterBehavior(state.defaultFilterBehavior),
    dashboardDensity: normalizeDashboardDensity(state.dashboardDensity),
    toolbarMode: normalizeToolbarMode(state.toolbarMode),
    borderRadius:
      state.borderRadius === 'sharp' || state.borderRadius === 'rounded'
        ? state.borderRadius
        : DEFAULT_APPEARANCE_PREFERENCES.borderRadius,
    reducedMotion:
      state.reducedMotion === 'reduce' || state.reducedMotion === 'full'
        ? state.reducedMotion
        : DEFAULT_APPEARANCE_PREFERENCES.reducedMotion,
    highContrast: Boolean(state.highContrast),
    fontScale:
      state.fontScale === 'medium' || state.fontScale === 'large'
        ? state.fontScale
        : DEFAULT_APPEARANCE_PREFERENCES.fontScale,
  };
}

/**
 * Resolves coordinated state when switching between `pageWidthMode` and legacy `fullWidthWorkspace` / `full-width` layoutMode.
 */
export function resolveWidthTransition(
  current: Pick<PersistedAppearancePreferences, 'layoutMode' | 'fullWidthWorkspace' | 'pageWidthMode'>,
  nextWidth: PersistedAppearancePreferences['pageWidthMode'],
) {
  const fullWidthWorkspace = nextWidth === 'full-width';
  const layoutMode =
    !fullWidthWorkspace && current.layoutMode === 'full-width' ? ('default' as LayoutMode) : current.layoutMode;
  return { layoutMode, fullWidthWorkspace, pageWidthMode: nextWidth };
}
