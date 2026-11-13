/**
 * Global Layout & Theme Preferences Store
 *
 * Coordinates application-wide shell configuration, including layout mode (standard, mini, full-width, hidden),
 * light/dark theme modes, solid/gradient sidebar color schemes, and primary brand palette tokens.
 *
 * Utilizes Zustand with the `persist` middleware to synchronize user preferences to `localStorage`.
 * Transient interaction states (such as hover overlays and mobile sidebar toggles) are intentionally
 * omitted from persistence via `partialize` to guarantee clean page initializations.
 *
 * @module store/layout
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Shell layout modes controlling structural dimensions and sidebar visibility:
 * - `default`: Standard full sidebar layout.
 * - `mini`: Compact icon-only sidebar layout.
 * - `hidden`: Sidebar hidden off-canvas until manually expanded.
 * - `full-width`: Maximum viewport container mode without fixed left sidebar margin.
 * - `horizontal`: Top-mounted horizontal navigation bar with hover-reveal submenus.
 */
export type LayoutMode = 'default' | 'mini' | 'hidden' | 'full-width' | 'horizontal';

/**
 * Global theme contrast mode. Controls `.dark` class application on document root.
 */
export type ThemeMode = 'light' | 'dark';

/**
 * Permitted sidebar color variants matching CSS design token definitions.
 * Includes solid fills and two-stop linear gradient schemes.
 */
export type SidebarColor =
  | 'light'
  | 'sidebar2'
  | 'sidebar3'
  | 'sidebar4'
  | 'sidebar5'
  | 'sidebar6'
  | 'sidebar7'
  | 'gradientsidebar1'
  | 'gradientsidebar2'
  | 'gradientsidebar3'
  | 'gradientsidebar4'
  | 'gradientsidebar5'
  | 'gradientsidebar6'
  | 'gradientsidebar7';

/**
 * Permitted top navigation bar color variants matching CSS design tokens.
 */
export type TopbarColor =
  | 'white'
  | 'topbar1'
  | 'topbar2'
  | 'topbar3'
  | 'topbar4'
  | 'topbar5'
  | 'topbar6'
  | 'gradienttopbar1'
  | 'gradienttopbar2'
  | 'gradienttopbar3'
  | 'gradienttopbar4'
  | 'gradienttopbar5'
  | 'gradienttopbar6'
  | 'gradienttopbar7';

/**
 * Accent brand color palette tokens mapped to `--color-primary` CSS custom properties.
 */
export type ThemeColor = 'primary' | 'secondary' | 'orange' | 'teal' | 'purple' | 'indigo' | 'info';

/**
 * Contract defining reactive layout state and mutating actions.
 */
interface LayoutState {
  /** Active light/dark mode */
  themeMode: ThemeMode;
  /** Active shell structural layout mode */
  layoutMode: LayoutMode;
  /** Active sidebar background color token */
  sidebarColor: SidebarColor;
  /** Active topbar background color token */
  topbarColor: TopbarColor;
  /** Primary accent brand color token */
  themeColor: ThemeColor;
  
  /** Ephemeral toggle for mobile drawer sidebar visibility */
  sidebarCollapsed: boolean;
  /** Ephemeral hover status when sidebar is in mini mode (expands on hover) */
  sidebarHovered: boolean;
  /** Drawer toggle for the right-hand theme customizer panel */
  customizerOpen: boolean;
  
  // Actions
  /** Updates the active theme mode */
  setThemeMode: (mode: ThemeMode) => void;
  /** Updates the layout structural mode */
  setLayoutMode: (mode: LayoutMode) => void;
  /** Updates the sidebar color theme token */
  setSidebarColor: (color: SidebarColor) => void;
  /** Updates the topbar color theme token */
  setTopbarColor: (color: TopbarColor) => void;
  /** Updates the primary brand accent color token */
  setThemeColor: (color: ThemeColor) => void;
  /** Sets whether the mini sidebar is currently hovered by cursor */
  setSidebarHovered: (hovered: boolean) => void;
  
  /** Toggles mobile drawer visibility */
  toggleSidebar: () => void;
  /** Toggles theme customizer drawer panel */
  toggleCustomizer: () => void;
  /** Resets theme tokens to default values and opens customizer */
  resetTheme: () => void;
}

/**
 * Default fallback configuration used for initial state and theme resets.
 */
const initialState = {
  themeMode: 'light' as ThemeMode,
  layoutMode: 'default' as LayoutMode,
  sidebarColor: 'light' as SidebarColor,
  topbarColor: 'white' as TopbarColor,
  themeColor: 'primary' as ThemeColor,
  sidebarCollapsed: false,
  sidebarHovered: false,
  customizerOpen: false,
};

/**
 * Persistent Zustand hook for accessing and updating layout preferences.
 */
export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      ...initialState,
      
      setThemeMode: (mode) => set({ themeMode: mode }),
      setLayoutMode: (mode) => set({ layoutMode: mode }),
      setSidebarColor: (color) => set({ sidebarColor: color }),
      setTopbarColor: (color) => set({ topbarColor: color }),
      setThemeColor: (color) => set({ themeColor: color }),
      setSidebarHovered: (hovered) => set({ sidebarHovered: hovered }),
      
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      toggleCustomizer: () => set((state) => ({ customizerOpen: !state.customizerOpen })),
      resetTheme: () => set({ ...initialState, customizerOpen: true }),
    }),
    {
      name: 'preclinic-theme-storage',
      partialize: (state) => ({
        themeMode: state.themeMode,
        layoutMode: state.layoutMode,
        sidebarColor: state.sidebarColor,
        topbarColor: state.topbarColor,
        themeColor: state.themeColor,
      }), // Don't persist UI state like sidebarCollapsed or customizerOpen
    }
  )
);
