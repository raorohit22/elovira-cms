/**
 * @fileoverview Theme, Branding & White-Labeling Types (Module 21)
 * @module modules/branding/branding.types
 * @description
 * Defines data structures and style tokens for multi-tenant white-labeling,
 * CSS custom property synthesis, and custom organizational branding assets.
 *
 * @enterprise-standard MNC Enterprise Multi-Tenant White-Labeling Architecture
 */

export interface ThemeTokens {
  primaryColor: string; // e.g. '#2563eb'
  secondaryColor: string; // e.g. '#475569'
  accentColor: string; // e.g. '#f59e0b'
  backgroundColor: string; // e.g. '#ffffff'
  textColor: string; // e.g. '#0f172a'
  borderRadius: string; // e.g. '0.375rem'
  fontFamily: string; // e.g. 'Inter, sans-serif'
  defaultThemeMode?: 'light' | 'dark' | 'system';
  defaultLayoutMode?: 'default' | 'mini' | 'hidden' | 'full-width' | 'horizontal';
  defaultSidebarColor?: string;
  defaultTopbarColor?: string;
  defaultThemeColor?: string;
  defaultDensity?: 'comfortable' | 'compact' | 'ultra-compact';
  defaultBorderRadius?: 'sharp' | 'default' | 'rounded';
  enforceOrgPalette?: boolean;
}

export interface BrandingAssets {
  logoUrl?: string;
  logoDarkUrl?: string;
  faviconUrl?: string;
  appTitle: string;
  supportUrl?: string;
  copyrightNotice?: string;
}

export interface TenantBrandConfig {
  tenantId: string;
  theme: ThemeTokens;
  assets: BrandingAssets;
  customCss?: string;
  updatedAt: Date;
}
