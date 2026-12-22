/**
 * Global Layout & Appearance Preferences Store
 *
 * Separates persisted layout & appearance preferences (`elovira-theme-storage`),
 * remembered navigation group expansion history, and ephemeral UI interaction state
 * (slide-over drawer visibility, temporary desktop rail collapse, hover overlay preview).
 *
 * @module store/layout
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  COMPACT_SIDEBAR_WIDTH_BOUNDS,
  SIDEBAR_WIDTH_BOUNDS,
  clampNumericPreference,
  normalizeExpandedGroupIds,
  normalizeLayoutPreferences,
  type GroupExpansionMode,
  type LayoutMode,
  type NavDensity,
} from '@/features/layout-engine/layout-config';
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_APPEARANCE_PREFERENCES,
  applyAppearanceToDocument,
  normalizeSidebarColor,
  normalizeTopbarColor,
  resolveThemeMode,
  type ContentDensity,
  type CornerRadiusPreset,
  type DashboardDensity,
  type DefaultFilterBehavior,
  type DefaultPageSize,
  type FontScalePreset,
  type PageWidthMode,
  type PersistedAppearancePreferences,
  type ReducedMotionPreference,
  type ResolvedThemeMode,
  type SidebarColor,
  type TableRowDensity,
  type ThemeColor,
  type ThemeMode,
  type ToolbarMode,
  type TopbarColor,
} from '@/lib/appearance-runtime';
import {
  INITIAL_PERSISTED_SLICE,
  buildPersistedSnapshot,
  resolveWidthTransition,
  type LayoutState,
  type PersistedSlice,
} from './layout-snapshot';

export type {
  ContentDensity,
  CornerRadiusPreset,
  DashboardDensity,
  DefaultFilterBehavior,
  DefaultPageSize,
  FontScalePreset,
  GroupExpansionMode,
  LayoutMode,
  LayoutState,
  NavDensity,
  PageWidthMode,
  PersistedAppearancePreferences,
  ReducedMotionPreference,
  ResolvedThemeMode,
  SidebarColor,
  TableRowDensity,
  ThemeColor,
  ThemeMode,
  ToolbarMode,
  TopbarColor,
};

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set, get) => {
      /** Applies an appearance token to the DOM runtime and stores it atomically. */
      const applyField =
        <K extends keyof PersistedAppearancePreferences>(key: K) =>
        (value: PersistedAppearancePreferences[K]) => {
          applyAppearanceToDocument({ ...get(), [key]: value });
          set({ [key]: value } as Partial<LayoutState>);
        };

      return {
        ...INITIAL_PERSISTED_SLICE,
        resolvedTheme: resolveThemeMode(DEFAULT_APPEARANCE_PREFERENCES.themeMode),
        drawerOpen: false,
        desktopSidebarCollapsed: false,
        sidebarHovered: false,

        setThemeMode: (themeMode) => {
          const resolvedTheme = applyAppearanceToDocument({ ...get(), themeMode });
          set({ themeMode, resolvedTheme });
        },

        setLayoutMode: (rawMode) => {
          const current = get();
          const normalized = normalizeLayoutPreferences({ ...current, layoutMode: rawMode });
          const nextFullWidth =
            normalized.layoutMode === 'full-width'
              ? true
              : current.layoutMode === 'full-width'
                ? false
                : current.fullWidthWorkspace;
          const nextPageWidth: PageWidthMode =
            normalized.layoutMode === 'full-width'
              ? 'full-width'
              : current.layoutMode === 'full-width'
                ? 'standard'
                : current.pageWidthMode;

          applyAppearanceToDocument({
            ...current,
            layoutMode: normalized.layoutMode,
            fullWidthWorkspace: nextFullWidth,
            pageWidthMode: nextPageWidth,
          });
          set({
            layoutMode: normalized.layoutMode,
            fullWidthWorkspace: nextFullWidth,
            pageWidthMode: nextPageWidth,
            drawerOpen: false,
            desktopSidebarCollapsed: false,
            sidebarHovered: false,
          });
        },

        setSidebarColor: (sidebarColor) => set({ sidebarColor: normalizeSidebarColor(sidebarColor) }),
        setTopbarColor: (topbarColor) => set({ topbarColor: normalizeTopbarColor(topbarColor) }),
        setThemeColor: applyField('themeColor'),
        setContentDensity: applyField('contentDensity'),
        setTableRowDensity: applyField('tableRowDensity'),
        setDefaultPageSize: applyField('defaultPageSize'),
        setPageWidthMode: (pageWidthMode) => {
          const patch = resolveWidthTransition(get(), pageWidthMode);
          applyAppearanceToDocument({ ...get(), ...patch });
          set(patch);
        },
        setDefaultFilterBehavior: applyField('defaultFilterBehavior'),
        setDashboardDensity: applyField('dashboardDensity'),
        setToolbarMode: applyField('toolbarMode'),
        setBorderRadius: applyField('borderRadius'),
        setReducedMotion: applyField('reducedMotion'),
        setHighContrast: applyField('highContrast'),
        setFontScale: applyField('fontScale'),
        setSidebarWidth: (rawWidth) => {
          const sidebarWidth = clampNumericPreference(
            rawWidth,
            SIDEBAR_WIDTH_BOUNDS.min,
            SIDEBAR_WIDTH_BOUNDS.max,
            SIDEBAR_WIDTH_BOUNDS.default,
          );
          applyAppearanceToDocument({ ...get(), sidebarWidth });
          set({ sidebarWidth });
        },
        setCompactSidebarWidth: (rawWidth) => {
          const compactSidebarWidth = clampNumericPreference(
            rawWidth,
            COMPACT_SIDEBAR_WIDTH_BOUNDS.min,
            COMPACT_SIDEBAR_WIDTH_BOUNDS.max,
            COMPACT_SIDEBAR_WIDTH_BOUNDS.default,
          );
          applyAppearanceToDocument({ ...get(), compactSidebarWidth });
          set({ compactSidebarWidth });
        },
        setMiniHoverExpand: (miniHoverExpand) =>
          set({ miniHoverExpand, sidebarHovered: miniHoverExpand ? get().sidebarHovered : false }),
        setStickyHeader: applyField('stickyHeader'),
        setFullWidthWorkspace: (fullWidthWorkspace) => {
          const patch = resolveWidthTransition(get(), fullWidthWorkspace ? 'full-width' : 'standard');
          applyAppearanceToDocument({ ...get(), ...patch });
          set(patch);
        },
        setGroupExpansionMode: (groupExpansionMode) => set({ groupExpansionMode }),
        setRememberExpandedGroups: (rememberExpandedGroups) =>
          set((state) => ({
            rememberExpandedGroups,
            expandedNavGroups: rememberExpandedGroups ? state.expandedNavGroups : [],
          })),
        setNavDensity: applyField('navDensity'),
        setShowNavIcons: (showNavIcons) => set({ showNavIcons }),
        setShowNavBadges: (showNavBadges) => set({ showNavBadges }),
        setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
        toggleDrawer: () => set((state) => ({ drawerOpen: !state.drawerOpen })),
        setDesktopSidebarCollapsed: (desktopSidebarCollapsed) =>
          set({ desktopSidebarCollapsed, sidebarHovered: false }),
        toggleDesktopCollapse: () =>
          set((state) => ({
            desktopSidebarCollapsed: !state.desktopSidebarCollapsed,
            sidebarHovered: false,
          })),
        setSidebarHovered: (sidebarHovered) => set({ sidebarHovered }),

        toggleNavGroup: (groupId) =>
          set((state) => {
            const isOpen = state.expandedNavGroups.includes(groupId);
            if (state.groupExpansionMode === 'accordion') {
              return { expandedNavGroups: isOpen ? [] : [groupId] };
            }
            return {
              expandedNavGroups: isOpen
                ? state.expandedNavGroups.filter((id) => id !== groupId)
                : [...state.expandedNavGroups, groupId],
            };
          }),

        setExpandedNavGroups: (groupIds) =>
          set({ expandedNavGroups: normalizeExpandedGroupIds(groupIds) }),

        refreshResolvedTheme: () => {
          const resolvedTheme = applyAppearanceToDocument(get());
          set({ resolvedTheme });
        },

        hydratePreferences: (prefs) => {
          const merged = buildPersistedSnapshot({ ...get(), ...prefs });
          const resolvedTheme = applyAppearanceToDocument(merged);
          set({
            ...merged,
            resolvedTheme,
            drawerOpen: false,
            desktopSidebarCollapsed: false,
            sidebarHovered: false,
          });
        },

        resetTheme: (overrides) => {
          const next = buildPersistedSnapshot({ ...DEFAULT_APPEARANCE_PREFERENCES, ...overrides });
          const resolvedTheme = applyAppearanceToDocument(next);
          set({
            ...next,
            expandedNavGroups: [],
            resolvedTheme,
            drawerOpen: false,
            desktopSidebarCollapsed: false,
            sidebarHovered: false,
          });
        },
      };
    },
    {
      name: APPEARANCE_STORAGE_KEY,
      partialize: (state) => ({
        ...buildPersistedSnapshot(state),
        expandedNavGroups: state.rememberExpandedGroups ? state.expandedNavGroups : [],
      }),
      merge: (persistedState, currentState) => {
        const raw =
          persistedState && typeof persistedState === 'object'
            ? (persistedState as Partial<PersistedSlice>)
            : {};
        const safePrefs = buildPersistedSnapshot({ ...currentState, ...raw });
        return {
          ...currentState,
          ...safePrefs,
          expandedNavGroups: safePrefs.rememberExpandedGroups
            ? normalizeExpandedGroupIds(raw.expandedNavGroups)
            : [],
          resolvedTheme: resolveThemeMode(safePrefs.themeMode),
          drawerOpen: false,
          desktopSidebarCollapsed: false,
          sidebarHovered: false,
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.refreshResolvedTheme();
      },
    },
  ),
);
