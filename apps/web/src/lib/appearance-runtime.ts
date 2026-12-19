/**
 * @fileoverview Centralized DOM Appearance Runtime & System Theme Resolver
 * @module lib/appearance-runtime
 * @description
 * Separates DOM side-effects (`html.dark`, density, radius, contrast, motion, and typography scale)
 * from Zustand store and React Settings views. Guarantees consistent rendering across light/dark/system
 * modes and prevents initial render theme flash.
 */

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';
export type LayoutMode = 'default' | 'mini' | 'hidden' | 'full-width' | 'horizontal';
export type ContentDensity = 'comfortable' | 'compact';
export type CornerRadiusPreset = 'sharp' | 'default' | 'rounded';
export type ReducedMotionPreference = 'system' | 'reduce' | 'full';
export type FontScalePreset = 'default' | 'medium' | 'large';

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

export type ThemeColor = 'primary' | 'secondary' | 'orange' | 'teal' | 'purple' | 'indigo' | 'info';

export interface PersistedAppearancePreferences {
  themeMode: ThemeMode;
  layoutMode: LayoutMode;
  sidebarColor: SidebarColor;
  topbarColor: TopbarColor;
  themeColor: ThemeColor;
  contentDensity: ContentDensity;
  borderRadius: CornerRadiusPreset;
  reducedMotion: ReducedMotionPreference;
  highContrast: boolean;
  fontScale: FontScalePreset;
}

export const APPEARANCE_STORAGE_KEY = 'elovira-theme-storage';

export const DEFAULT_APPEARANCE_PREFERENCES: PersistedAppearancePreferences = {
  themeMode: 'light',
  layoutMode: 'default',
  sidebarColor: 'light',
  topbarColor: 'white',
  themeColor: 'primary',
  contentDensity: 'comfortable',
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
 * Applies theme, layout density, radius, motion, and accessibility attributes directly onto `<html>`.
 */
export function applyAppearanceToDocument(
  prefs: PersistedAppearancePreferences,
  enforceOrgPalette = false,
): ResolvedThemeMode {
  const resolved = resolveThemeMode(prefs.themeMode);
  if (typeof document === 'undefined') return resolved;

  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.dataset.theme = resolved;
  root.dataset.color = enforceOrgPalette ? 'primary' : prefs.themeColor || 'primary';
  root.dataset.density = prefs.contentDensity || 'comfortable';
  root.dataset.radius = prefs.borderRadius || 'default';
  root.dataset.contrast = prefs.highContrast ? 'high' : 'normal';
  root.dataset.fontScale = prefs.fontScale || 'default';

  const reduceMotion =
    prefs.reducedMotion === 'reduce' ||
    (prefs.reducedMotion === 'system' && getOsPrefersReducedMotion());
  root.dataset.motion = reduceMotion ? 'reduced' : 'normal';

  return resolved;
}
