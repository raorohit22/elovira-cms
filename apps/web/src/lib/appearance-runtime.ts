/**
 * @fileoverview Centralized DOM Appearance Runtime & System Theme Resolver
 * @module lib/appearance-runtime
 * @description
 * Separates DOM side-effects (`html.dark`, density, radius, contrast, motion, typography scale,
 * and centralized Layout Engine geometry CSS custom properties) from Zustand store and React views.
 */

import {
  DEFAULT_LAYOUT_PREFERENCES,
  normalizeLayoutPreferences,
  type GroupExpansionMode,
  type LayoutMode,
  type LayoutPreferences,
  type NavDensity,
} from '@/features/layout-engine/layout-config';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';
export type ContentDensity = 'comfortable' | 'compact' | 'ultra-compact';
export type TableRowDensity = 'compact' | 'standard' | 'expanded';
export type DefaultPageSize = 10 | 25 | 50 | 100;
export type PageWidthMode = 'standard' | 'wide' | 'full-width';
export type DefaultFilterBehavior = 'remember' | 'reset';
export type DashboardDensity = 'compact' | 'standard' | 'ultra-compact';
export type ToolbarMode = 'expanded' | 'compact';
export type CornerRadiusPreset = 'sharp' | 'default' | 'rounded';
export type ReducedMotionPreference = 'system' | 'reduce' | 'full';
export type FontScalePreset = 'default' | 'medium' | 'large';
export type { GroupExpansionMode, LayoutMode, LayoutPreferences, NavDensity };

export type SidebarColor =
  | 'light'
  | 'sidebar2'
  | 'sidebar3'
  | 'sidebar4'
  | 'sidebar5'
  | 'sidebar6'
  | 'sidebar7';

export type TopbarColor =
  | 'white'
  | 'topbar1'
  | 'topbar2'
  | 'topbar3'
  | 'topbar4'
  | 'topbar5'
  | 'topbar6';

export const VALID_SIDEBAR_COLORS: readonly SidebarColor[] = [
  'light',
  'sidebar2',
  'sidebar3',
  'sidebar4',
  'sidebar5',
  'sidebar6',
  'sidebar7',
] as const;

export const VALID_TOPBAR_COLORS: readonly TopbarColor[] = [
  'white',
  'topbar1',
  'topbar2',
  'topbar3',
  'topbar4',
  'topbar5',
  'topbar6',
] as const;

/** Ensures persisted or legacy sidebar color tokens belong to active solid presets. */
export function normalizeSidebarColor(value: unknown): SidebarColor {
  return typeof value === 'string' && (VALID_SIDEBAR_COLORS as readonly string[]).includes(value)
    ? (value as SidebarColor)
    : 'light';
}

/** Ensures persisted or legacy topbar color tokens belong to active solid presets. */
export function normalizeTopbarColor(value: unknown): TopbarColor {
  return typeof value === 'string' && (VALID_TOPBAR_COLORS as readonly string[]).includes(value)
    ? (value as TopbarColor)
    : 'white';
}

/** Normalizes UI density tier with `'compact'` as the enterprise default. */
export function normalizeContentDensity(value: unknown): ContentDensity {
  return value === 'comfortable' || value === 'compact' || value === 'ultra-compact'
    ? value
    : 'compact';
}

/** Normalizes independent table row spacing override. */
export function normalizeTableRowDensity(value: unknown): TableRowDensity {
  return value === 'compact' || value === 'standard' || value === 'expanded' ? value : 'standard';
}

/** Normalizes default pagination size to supported enterprise options. */
export function normalizeDefaultPageSize(value: unknown): DefaultPageSize {
  return value === 10 || value === 25 || value === 50 || value === 100 ? value : 25;
}

/** Normalizes workspace width mode (`standard`, `wide`, `full-width`). */
export function normalizePageWidthMode(value: unknown, legacyFullWidth?: unknown): PageWidthMode {
  if (value === 'standard' || value === 'wide' || value === 'full-width') return value;
  return legacyFullWidth === true ? 'full-width' : 'standard';
}

/** Normalizes filter persistence behavior (`remember` vs `reset`). */
export function normalizeDefaultFilterBehavior(value: unknown): DefaultFilterBehavior {
  return value === 'reset' ? 'reset' : 'remember';
}

/** Normalizes dashboard widget/KPI density preset. */
export function normalizeDashboardDensity(value: unknown): DashboardDensity {
  return value === 'compact' || value === 'standard' || value === 'ultra-compact'
    ? value
    : 'compact';
}

/** Normalizes table & filter toolbar mode (`expanded` vs `compact`). */
export function normalizeToolbarMode(value: unknown): ToolbarMode {
  return value === 'expanded' ? 'expanded' : 'compact';
}

export type ThemeColor = 'primary' | 'secondary' | 'orange' | 'teal' | 'purple' | 'indigo' | 'info';

export interface PersistedAppearancePreferences extends LayoutPreferences {
  themeMode: ThemeMode;
  sidebarColor: SidebarColor;
  topbarColor: TopbarColor;
  themeColor: ThemeColor;
  contentDensity: ContentDensity;
  tableRowDensity: TableRowDensity;
  defaultPageSize: DefaultPageSize;
  pageWidthMode: PageWidthMode;
  defaultFilterBehavior: DefaultFilterBehavior;
  dashboardDensity: DashboardDensity;
  toolbarMode: ToolbarMode;
  borderRadius: CornerRadiusPreset;
  reducedMotion: ReducedMotionPreference;
  highContrast: boolean;
  fontScale: FontScalePreset;
}

export const APPEARANCE_STORAGE_KEY = 'elovira-theme-storage';

export const DEFAULT_APPEARANCE_PREFERENCES: PersistedAppearancePreferences = {
  ...DEFAULT_LAYOUT_PREFERENCES,
  themeMode: 'light',
  sidebarColor: 'light',
  topbarColor: 'white',
  themeColor: 'primary',
  contentDensity: 'compact',
  tableRowDensity: 'standard',
  defaultPageSize: 25,
  pageWidthMode: 'standard',
  defaultFilterBehavior: 'remember',
  dashboardDensity: 'compact',
  toolbarMode: 'compact',
  borderRadius: 'default',
  reducedMotion: 'system',
  highContrast: false,
  fontScale: 'default',
};

export function getOsPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function getOsPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function resolveThemeMode(mode: ThemeMode): ResolvedThemeMode {
  if (mode === 'dark') return 'dark';
  if (mode === 'system') return getOsPrefersDark() ? 'dark' : 'light';
  return 'light';
}

/**
 * Applies theme, layout engine CSS variables, density, radius, motion, and accessibility
 * attributes directly onto `<html>`.
 */
export function applyAppearanceToDocument(
  prefs: Partial<PersistedAppearancePreferences>,
  enforceOrgPalette = false,
): ResolvedThemeMode {
  const themeMode: ThemeMode =
    prefs.themeMode === 'dark' || prefs.themeMode === 'system' ? prefs.themeMode : 'light';
  const resolved = resolveThemeMode(themeMode);
  if (typeof document === 'undefined') return resolved;

  const layout = normalizeLayoutPreferences(prefs);
  const root = document.documentElement;

  const effectivePageWidth =
    layout.layoutMode === 'full-width' || layout.fullWidthWorkspace
      ? 'full-width'
      : normalizePageWidthMode(prefs.pageWidthMode);

  root.classList.toggle('dark', resolved === 'dark');
  root.dataset.theme = resolved;
  root.dataset.color = enforceOrgPalette ? 'primary' : prefs.themeColor || 'primary';
  root.dataset.density = normalizeContentDensity(prefs.contentDensity);
  root.dataset.tableRows = normalizeTableRowDensity(prefs.tableRowDensity);
  root.dataset.defaultPageSize = String(normalizeDefaultPageSize(prefs.defaultPageSize));
  root.dataset.pageWidth = effectivePageWidth;
  root.dataset.filterBehavior = normalizeDefaultFilterBehavior(prefs.defaultFilterBehavior);
  root.dataset.dashboardDensity = normalizeDashboardDensity(prefs.dashboardDensity);
  root.dataset.toolbarMode = normalizeToolbarMode(prefs.toolbarMode);
  root.dataset.radius = prefs.borderRadius || 'default';
  root.dataset.contrast = prefs.highContrast ? 'high' : 'normal';
  root.dataset.fontScale = prefs.fontScale || 'default';

  const reduceMotion =
    prefs.reducedMotion === 'reduce' ||
    ((prefs.reducedMotion ?? 'system') === 'system' && getOsPrefersReducedMotion());
  root.dataset.motion = reduceMotion ? 'reduced' : 'normal';

  // Synchronize centralized layout engine CSS variables & surface data attributes
  root.dataset.sidebar = normalizeSidebarColor(prefs.sidebarColor);
  root.dataset.topbar = normalizeTopbarColor(prefs.topbarColor);
  root.dataset.layout = layout.layoutMode;
  root.dataset.navDensity = layout.navDensity;
  root.dataset.stickyHeader = String(layout.stickyHeader);
  root.dataset.fullWidth = String(effectivePageWidth === 'full-width');
  root.style.setProperty('--sidenav-width', `${layout.sidebarWidth}px`);
  root.style.setProperty('--sidenav-width-sm', `${layout.compactSidebarWidth}px`);

  return resolved;
}
