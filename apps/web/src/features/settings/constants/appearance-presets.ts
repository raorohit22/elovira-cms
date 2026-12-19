/**
 * @fileoverview Centralized Appearance, Layout, Radius, Density & Accessibility Presets
 * @module features/settings/constants/appearance-presets
 */

import defaultLayoutImg from '@/assets/img/theme/default.svg';
import miniLayoutImg from '@/assets/img/theme/mini.svg';
import fullwidthLayoutImg from '@/assets/img/theme/full-width.svg';
import horizontalLayoutImg from '@/assets/img/theme/horizontal.svg';
import type {
  ContentDensity,
  CornerRadiusPreset,
  FontScalePreset,
  LayoutMode,
  ReducedMotionPreference,
  SidebarColor,
  ThemeColor,
  ThemeMode,
  TopbarColor,
} from '@/store/layout';

export const THEME_MODE_OPTIONS: ReadonlyArray<{
  value: ThemeMode;
  label: string;
  description: string;
}> = [
  { value: 'light', label: 'Light', description: 'Crisp bright clinical surfaces' },
  { value: 'dark', label: 'Dark', description: 'Low-glare navy slate surfaces' },
  { value: 'system', label: 'System Default', description: 'Automatically matches OS theme' },
];

export const LAYOUT_OPTIONS: ReadonlyArray<{
  value: LayoutMode;
  label: string;
  description: string;
  img: string;
}> = [
  { value: 'default', label: 'Expanded Sidebar', description: 'Full navigation labels & groups', img: defaultLayoutImg },
  { value: 'mini', label: 'Collapsed (Mini)', description: 'Compact icon rail with hover expand', img: miniLayoutImg },
  { value: 'hidden', label: 'Hidden Drawer', description: 'On-demand slide-over navigation', img: fullwidthLayoutImg },
  { value: 'full-width', label: 'Full Width', description: 'Edge-to-edge workspace viewport', img: fullwidthLayoutImg },
  { value: 'horizontal', label: 'Horizontal Bar', description: 'Top-mounted dropdown navigation', img: horizontalLayoutImg },
];

export const DENSITY_OPTIONS: ReadonlyArray<{
  value: ContentDensity;
  label: string;
  description: string;
}> = [
  { value: 'comfortable', label: 'Comfortable', description: 'Balanced clinical form & table spacing' },
  { value: 'compact', label: 'Compact', description: 'Higher data density for tables & queues' },
];

export const RADIUS_OPTIONS: ReadonlyArray<{
  value: CornerRadiusPreset;
  label: string;
  sampleClass: string;
}> = [
  { value: 'sharp', label: 'Sharp (Enterprise)', sampleClass: 'rounded-none' },
  { value: 'default', label: 'Balanced (Default)', sampleClass: 'rounded-md' },
  { value: 'rounded', label: 'Soft Rounded', sampleClass: 'rounded-xl' },
];

export const MOTION_OPTIONS: ReadonlyArray<{
  value: ReducedMotionPreference;
  label: string;
  description: string;
}> = [
  { value: 'system', label: 'Follow System', description: 'Respects OS prefers-reduced-motion' },
  { value: 'reduce', label: 'Reduced Motion', description: 'Minimizes transitions and animations' },
  { value: 'full', label: 'Full Motion', description: 'Standard UI transitions enabled' },
];

export const FONT_SCALE_OPTIONS: ReadonlyArray<{
  value: FontScalePreset;
  label: string;
  scaleText: string;
}> = [
  { value: 'default', label: 'Standard', scaleText: '100% (16px)' },
  { value: 'medium', label: 'Medium', scaleText: '105% (16.75px)' },
  { value: 'large', label: 'Large', scaleText: '111% (17.75px)' },
];

export const SOLID_SIDEBAR_COLORS: ReadonlyArray<{ value: SidebarColor; label: string; class: string }> = [
  { value: 'light', label: 'Light Default', class: 'bg-white' },
  { value: 'sidebar2', label: 'Cool Gray', class: 'bg-[#F5F6F8]' },
  { value: 'sidebar3', label: 'Midnight Navy', class: 'bg-[#0A1B39]' },
  { value: 'sidebar4', label: 'Clinical Indigo', class: 'bg-[#2E37A4]' },
  { value: 'sidebar5', label: 'Medical Teal', class: 'bg-[#00D3C7]' },
  { value: 'sidebar6', label: 'Azure Blue', class: 'bg-[#2F80ED]' },
  { value: 'sidebar7', label: 'Royal Violet', class: 'bg-[#6610f2]' },
];

export const GRADIENT_SIDEBAR_COLORS: ReadonlyArray<{ value: SidebarColor; label: string; class: string }> = [
  { value: 'gradientsidebar1', label: 'Violet Indigo', class: 'bg-gradient-to-b from-[#6610f2] to-[#2E37A4]' },
  { value: 'gradientsidebar2', label: 'Indigo Violet', class: 'bg-gradient-to-b from-[#2E37A4] to-[#6610f2]' },
  { value: 'gradientsidebar3', label: 'Teal Indigo', class: 'bg-gradient-to-b from-[#00D3C7] to-[#2E37A4]' },
  { value: 'gradientsidebar4', label: 'Slate Navy', class: 'bg-gradient-to-b from-[#0A1B39] to-[#334564]' },
  { value: 'gradientsidebar5', label: 'Purple Indigo', class: 'bg-gradient-to-b from-[#6f42c1] to-[#2E37A4]' },
  { value: 'gradientsidebar6', label: 'Amber Indigo', class: 'bg-gradient-to-b from-[#fd7e14] to-[#2E37A4]' },
  { value: 'gradientsidebar7', label: 'Azure Teal', class: 'bg-gradient-to-b from-[#2F80ED] to-[#00D3C7]' },
];

export const SOLID_TOPBAR_COLORS: ReadonlyArray<{ value: TopbarColor; label: string; class: string }> = [
  { value: 'white', label: 'White Default', class: 'bg-white' },
  { value: 'topbar1', label: 'Soft Slate', class: 'bg-[#F5F6F8]' },
  { value: 'topbar2', label: 'Midnight Navy', class: 'bg-[#0A1B39]' },
  { value: 'topbar3', label: 'Clinical Indigo', class: 'bg-[#2E37A4]' },
  { value: 'topbar4', label: 'Medical Teal', class: 'bg-[#00D3C7]' },
  { value: 'topbar5', label: 'Azure Blue', class: 'bg-[#2F80ED]' },
  { value: 'topbar6', label: 'Royal Violet', class: 'bg-[#6610f2]' },
];

export const GRADIENT_TOPBAR_COLORS: ReadonlyArray<{ value: TopbarColor; label: string; class: string }> = [
  { value: 'gradienttopbar1', label: 'Violet Indigo', class: 'bg-gradient-to-r from-[#6610f2] to-[#2E37A4]' },
  { value: 'gradienttopbar2', label: 'Indigo Violet', class: 'bg-gradient-to-r from-[#2E37A4] to-[#6610f2]' },
  { value: 'gradienttopbar3', label: 'Teal Indigo', class: 'bg-gradient-to-r from-[#00D3C7] to-[#2E37A4]' },
  { value: 'gradienttopbar4', label: 'Slate Navy', class: 'bg-gradient-to-r from-[#0A1B39] to-[#334564]' },
  { value: 'gradienttopbar5', label: 'Purple Indigo', class: 'bg-gradient-to-r from-[#6f42c1] to-[#2E37A4]' },
  { value: 'gradienttopbar6', label: 'Amber Indigo', class: 'bg-gradient-to-r from-[#fd7e14] to-[#2E37A4]' },
  { value: 'gradienttopbar7', label: 'Azure Teal', class: 'bg-gradient-to-r from-[#2F80ED] to-[#00D3C7]' },
];

export const THEME_COLORS: ReadonlyArray<{ value: ThemeColor; label: string; class: string }> = [
  { value: 'primary', label: 'Elovira Indigo', class: 'bg-[#2E37A4]' },
  { value: 'secondary', label: 'Clinical Teal', class: 'bg-[#00D3C7]' },
  { value: 'orange', label: 'Warm Amber', class: 'bg-[#fd7e14]' },
  { value: 'teal', label: 'Mint Emerald', class: 'bg-[#20c997]' },
  { value: 'purple', label: 'Deep Purple', class: 'bg-[#6f42c1]' },
  { value: 'indigo', label: 'Electric Violet', class: 'bg-[#6610f2]' },
  { value: 'info', label: 'Azure Blue', class: 'bg-[#2F80ED]' },
];
