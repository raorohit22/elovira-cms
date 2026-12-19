/**
 * Global Layout & Appearance Preferences Store
 *
 * Coordinates shell layout mode, light/dark/system theme resolution, sidebar & topbar palettes,
 * brand accent tokens, content density, corner radius, and accessibility preferences.
 * Persists user settings to `localStorage` (`elovira-theme-storage`) and synchronizes across
 * browser tabs and organization defaults without rendering floating UI triggers.
 *
 * @module store/layout
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_APPEARANCE_PREFERENCES,
  applyAppearanceToDocument,
  resolveThemeMode,
  type ContentDensity,
  type CornerRadiusPreset,
  type FontScalePreset,
  type LayoutMode,
  type PersistedAppearancePreferences,
  type ReducedMotionPreference,
  type ResolvedThemeMode,
  type SidebarColor,
  type ThemeColor,
  type ThemeMode,
  type TopbarColor,
} from '@/lib/appearance-runtime';

export type {
  ContentDensity,
  CornerRadiusPreset,
  FontScalePreset,
  LayoutMode,
  PersistedAppearancePreferences,
  ReducedMotionPreference,
  ResolvedThemeMode,
  SidebarColor,
  ThemeColor,
  ThemeMode,
  TopbarColor,
};

interface LayoutState extends PersistedAppearancePreferences {
  /** Concrete light/dark resolution (resolves `'system'` against OS media query) */
  resolvedTheme: ResolvedThemeMode;
  /** Ephemeral toggle for mobile drawer sidebar visibility */
  sidebarCollapsed: boolean;
  /** Ephemeral hover status when sidebar is in mini mode (expands on hover) */
  sidebarHovered: boolean;

  setThemeMode: (mode: ThemeMode) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  setSidebarColor: (color: SidebarColor) => void;
  setTopbarColor: (color: TopbarColor) => void;
  setThemeColor: (color: ThemeColor) => void;
  setContentDensity: (density: ContentDensity) => void;
  setBorderRadius: (radius: CornerRadiusPreset) => void;
  setReducedMotion: (motion: ReducedMotionPreference) => void;
  setHighContrast: (enabled: boolean) => void;
  setFontScale: (scale: FontScalePreset) => void;
  setSidebarHovered: (hovered: boolean) => void;
  toggleSidebar: () => void;
  refreshResolvedTheme: () => void;
  hydratePreferences: (prefs: Partial<PersistedAppearancePreferences>) => void;
  resetTheme: (overrides?: Partial<PersistedAppearancePreferences>) => void;
}

const initialState: Omit<LayoutState, 'setThemeMode' | 'setLayoutMode' | 'setSidebarColor' | 'setTopbarColor' | 'setThemeColor' | 'setContentDensity' | 'setBorderRadius' | 'setReducedMotion' | 'setHighContrast' | 'setFontScale' | 'setSidebarHovered' | 'toggleSidebar' | 'refreshResolvedTheme' | 'hydratePreferences' | 'resetTheme'> = {
  ...DEFAULT_APPEARANCE_PREFERENCES,
  resolvedTheme: resolveThemeMode(DEFAULT_APPEARANCE_PREFERENCES.themeMode),
  sidebarCollapsed: false,
  sidebarHovered: false,
};

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setThemeMode: (themeMode) => {
        const next = { ...get(), themeMode };
        const resolvedTheme = applyAppearanceToDocument(next);
        set({ themeMode, resolvedTheme });
      },

      setLayoutMode: (layoutMode) => set({ layoutMode }),

      setSidebarColor: (sidebarColor) => set({ sidebarColor }),

      setTopbarColor: (topbarColor) => set({ topbarColor }),

      setThemeColor: (themeColor) => set({ themeColor }),

      setContentDensity: (contentDensity) => {
        const next = { ...get(), contentDensity };
        applyAppearanceToDocument(next);
        set({ contentDensity });
      },

      setBorderRadius: (borderRadius) => {
        const next = { ...get(), borderRadius };
        applyAppearanceToDocument(next);
        set({ borderRadius });
      },

      setReducedMotion: (reducedMotion) => {
        const next = { ...get(), reducedMotion };
        applyAppearanceToDocument(next);
        set({ reducedMotion });
      },

      setHighContrast: (highContrast) => {
        const next = { ...get(), highContrast };
        applyAppearanceToDocument(next);
        set({ highContrast });
      },

      setFontScale: (fontScale) => {
        const next = { ...get(), fontScale };
        applyAppearanceToDocument(next);
        set({ fontScale });
      },

      setSidebarHovered: (sidebarHovered) => set({ sidebarHovered }),

      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      refreshResolvedTheme: () => {
        const resolvedTheme = applyAppearanceToDocument(get());
        set({ resolvedTheme });
      },

      hydratePreferences: (prefs) => {
        const current = get();
        const merged: PersistedAppearancePreferences = {
          themeMode: prefs.themeMode ?? current.themeMode,
          layoutMode: prefs.layoutMode ?? current.layoutMode,
          sidebarColor: prefs.sidebarColor ?? current.sidebarColor,
          topbarColor: prefs.topbarColor ?? current.topbarColor,
          themeColor: prefs.themeColor ?? current.themeColor,
          contentDensity: prefs.contentDensity ?? current.contentDensity,
          borderRadius: prefs.borderRadius ?? current.borderRadius,
          reducedMotion: prefs.reducedMotion ?? current.reducedMotion,
          highContrast: prefs.highContrast ?? current.highContrast,
          fontScale: prefs.fontScale ?? current.fontScale,
        };
        const resolvedTheme = applyAppearanceToDocument(merged);
        set({ ...merged, resolvedTheme });
      },

      resetTheme: (overrides) => {
        const next: PersistedAppearancePreferences = {
          ...DEFAULT_APPEARANCE_PREFERENCES,
          ...overrides,
        };
        const resolvedTheme = applyAppearanceToDocument(next);
        set({
          ...next,
          resolvedTheme,
          sidebarCollapsed: false,
          sidebarHovered: false,
        });
      },
    }),
    {
      name: APPEARANCE_STORAGE_KEY,
      partialize: (state) => ({
        themeMode: state.themeMode,
        layoutMode: state.layoutMode,
        sidebarColor: state.sidebarColor,
        topbarColor: state.topbarColor,
        themeColor: state.themeColor,
        contentDensity: state.contentDensity,
        borderRadius: state.borderRadius,
        reducedMotion: state.reducedMotion,
        highContrast: state.highContrast,
        fontScale: state.fontScale,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.refreshResolvedTheme();
        }
      },
    },
  ),
);
