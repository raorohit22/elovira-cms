/**
 * @fileoverview Centralized Appearance, Layout, Radius, Density & Accessibility Presets
 * @module features/settings/constants/appearance-presets
 */

import defaultLayoutImg from '@/assets/img/theme/default.svg';
import miniLayoutImg from '@/assets/img/theme/mini.svg';
import hiddenLayoutImg from '@/assets/img/theme/hidden.svg';
import fullwidthLayoutImg from '@/assets/img/theme/full-width.svg';
import horizontalLayoutImg from '@/assets/img/theme/horizontal.svg';
import type {
  ContentDensity,
  CornerRadiusPreset,
  DashboardDensity,
  DefaultFilterBehavior,
  DefaultPageSize,
  FontScalePreset,
  GroupExpansionMode,
  LayoutMode,
  NavDensity,
  PageWidthMode,
  ReducedMotionPreference,
  SidebarColor,
  TableRowDensity,
  ThemeColor,
  ThemeMode,
  ToolbarMode,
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
  { value: 'default', label: 'Expanded Sidebar', description: 'Persistent full navigation sidebar', img: defaultLayoutImg },
  { value: 'mini', label: 'Collapsed (Mini)', description: 'Icon rail with flyouts & overlay hover', img: miniLayoutImg },
  { value: 'hidden', label: 'Hidden Drawer', description: 'On-demand slide-over navigation drawer', img: hiddenLayoutImg },
  { value: 'full-width', label: 'Full Width', description: 'Edge-to-edge workspace with navigation', img: fullwidthLayoutImg },
  { value: 'horizontal', label: 'Horizontal Bar', description: 'Single-row top dropdown navigation', img: horizontalLayoutImg },
];

export const NAV_DENSITY_OPTIONS: ReadonlyArray<{
  value: NavDensity;
  label: string;
}> = [
  { value: 'compact', label: 'Compact' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'spacious', label: 'Spacious' },
];

export const GROUP_EXPANSION_OPTIONS: ReadonlyArray<{
  value: GroupExpansionMode;
  label: string;
}> = [
  { value: 'multi', label: 'Allow Multiple Open' },
  { value: 'accordion', label: 'Single Accordion Group' },
];

export const SIDEBAR_WIDTH_OPTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 240, label: '240 px (Compact)' },
  { value: 260, label: '260 px (Narrow)' },
  { value: 276, label: '276 px (Default)' },
  { value: 296, label: '296 px (Wide)' },
  { value: 320, label: '320 px (Extra Wide)' },
];

export const COMPACT_SIDEBAR_WIDTH_OPTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 64, label: '64 px (Tight)' },
  { value: 70, label: '70 px (Default)' },
  { value: 78, label: '78 px (Balanced)' },
  { value: 88, label: '88 px (Relaxed)' },
];

export const DENSITY_OPTIONS: ReadonlyArray<{
  value: ContentDensity;
  label: string;
  description: string;
}> = [
  { value: 'comfortable', label: 'Comfortable', description: 'Spacious clinical padding & taller controls' },
  { value: 'compact', label: 'Compact (Default)', description: 'Balanced enterprise density across tables & forms' },
  { value: 'ultra-compact', label: 'Ultra Compact', description: 'Maximum dataset rows & tight operational layout' },
];

export const TABLE_ROW_DENSITY_OPTIONS: ReadonlyArray<{ value: TableRowDensity; label: string }> = [
  { value: 'compact', label: 'Compact' },
  { value: 'standard', label: 'Standard' },
  { value: 'expanded', label: 'Expanded' },
];

export const DEFAULT_PAGE_SIZE_OPTIONS: ReadonlyArray<{ value: DefaultPageSize; label: string }> = [
  { value: 10, label: '10 rows / page' },
  { value: 25, label: '25 rows / page' },
  { value: 50, label: '50 rows / page' },
  { value: 100, label: '100 rows / page' },
];

export const PAGE_WIDTH_OPTIONS: ReadonlyArray<{ value: PageWidthMode; label: string }> = [
  { value: 'standard', label: 'Standard (1160px)' },
  { value: 'wide', label: 'Wide (1440px)' },
  { value: 'full-width', label: 'Full Width (Edge-to-Edge)' },
];

export const DEFAULT_FILTER_OPTIONS: ReadonlyArray<{ value: DefaultFilterBehavior; label: string }> = [
  { value: 'remember', label: 'Remember last used' },
  { value: 'reset', label: 'Reset on revisit' },
];

export const DASHBOARD_DENSITY_OPTIONS: ReadonlyArray<{ value: DashboardDensity; label: string }> = [
  { value: 'compact', label: 'Compact (Default)' },
  { value: 'standard', label: 'Standard' },
  { value: 'ultra-compact', label: 'Ultra Compact' },
];

export const TOOLBAR_MODE_OPTIONS: ReadonlyArray<{ value: ToolbarMode; label: string }> = [
  { value: 'compact', label: 'Compact' },
  { value: 'expanded', label: 'Expanded' },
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
  { value: 'sidebar3', label: 'Deep Navy', class: 'bg-[#0B1F44]' },
  { value: 'sidebar4', label: 'Elovira Blue', class: 'bg-[#2563EB]' },
  { value: 'sidebar5', label: 'Medical Teal', class: 'bg-[#00D3C7]' },
  { value: 'sidebar6', label: 'Azure Blue', class: 'bg-[#1D6CE0]' },
  { value: 'sidebar7', label: 'Elovira Indigo', class: 'bg-[#4F46E5]' },
];

export const SOLID_TOPBAR_COLORS: ReadonlyArray<{ value: TopbarColor; label: string; class: string }> = [
  { value: 'white', label: 'White Default', class: 'bg-white' },
  { value: 'topbar1', label: 'Soft Slate', class: 'bg-[#F5F6F8]' },
  { value: 'topbar2', label: 'Deep Navy', class: 'bg-[#0B1F44]' },
  { value: 'topbar3', label: 'Elovira Blue', class: 'bg-[#2563EB]' },
  { value: 'topbar4', label: 'Medical Teal', class: 'bg-[#00D3C7]' },
  { value: 'topbar5', label: 'Azure Blue', class: 'bg-[#1D6CE0]' },
  { value: 'topbar6', label: 'Elovira Indigo', class: 'bg-[#4F46E5]' },
];

export const THEME_COLORS: ReadonlyArray<{ value: ThemeColor; label: string; class: string }> = [
  { value: 'primary', label: 'Elovira Blue', class: 'bg-[#2563EB]' },
  { value: 'secondary', label: 'Clinical Teal', class: 'bg-[#0D9488]' },
  { value: 'orange', label: 'Warm Amber', class: 'bg-[#C25700]' },
  { value: 'teal', label: 'Mint Emerald', class: 'bg-[#059669]' },
  { value: 'purple', label: 'Deep Purple', class: 'bg-[#6F42C1]' },
  { value: 'indigo', label: 'Elovira Indigo', class: 'bg-[#4F46E5]' },
  { value: 'info', label: 'Azure Blue', class: 'bg-[#1D6CE0]' },
];
