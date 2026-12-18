/**
 * @fileoverview Theme Customizer Visual Palette & Layout Option Presets
 * @module components/layout/theme-presets
 */

import defaultLayoutImg from '@/assets/img/theme/default.svg';
import miniLayoutImg from '@/assets/img/theme/mini.svg';
import fullwidthLayoutImg from '@/assets/img/theme/full-width.svg';
import horizontalLayoutImg from '@/assets/img/theme/horizontal.svg';
import type {
  LayoutMode,
  SidebarColor,
  ThemeColor,
  TopbarColor,
} from '@/store/layout';

export const LAYOUT_OPTIONS: ReadonlyArray<{
  value: LayoutMode;
  label: string;
  img: string;
}> = [
  { value: 'default', label: 'Default', img: defaultLayoutImg },
  { value: 'mini', label: 'Mini', img: miniLayoutImg },
  { value: 'hidden', label: 'Hidden', img: fullwidthLayoutImg },
  { value: 'full-width', label: 'Full Width', img: fullwidthLayoutImg },
  { value: 'horizontal', label: 'Horizontal', img: horizontalLayoutImg },
];

export const SOLID_SIDEBAR_COLORS: ReadonlyArray<{ value: SidebarColor; class: string }> = [
  { value: 'light', class: 'bg-white' },
  { value: 'sidebar2', class: 'bg-[#F5F6F8]' },
  { value: 'sidebar3', class: 'bg-[#0A1B39]' },
  { value: 'sidebar4', class: 'bg-[#2E37A4]' },
  { value: 'sidebar5', class: 'bg-[#00D3C7]' },
  { value: 'sidebar6', class: 'bg-[#2F80ED]' },
  { value: 'sidebar7', class: 'bg-[#6610f2]' },
];

export const GRADIENT_SIDEBAR_COLORS: ReadonlyArray<{ value: SidebarColor; class: string }> = [
  { value: 'gradientsidebar1', class: 'bg-gradient-to-b from-[#6610f2] to-[#2E37A4]' },
  { value: 'gradientsidebar2', class: 'bg-gradient-to-b from-[#2E37A4] to-[#6610f2]' },
  { value: 'gradientsidebar3', class: 'bg-gradient-to-b from-[#00D3C7] to-[#2E37A4]' },
  { value: 'gradientsidebar4', class: 'bg-gradient-to-b from-[#0A1B39] to-[#334564]' },
  { value: 'gradientsidebar5', class: 'bg-gradient-to-b from-[#6f42c1] to-[#2E37A4]' },
  { value: 'gradientsidebar6', class: 'bg-gradient-to-b from-[#fd7e14] to-[#2E37A4]' },
  { value: 'gradientsidebar7', class: 'bg-gradient-to-b from-[#2F80ED] to-[#00D3C7]' },
];

export const SOLID_TOPBAR_COLORS: ReadonlyArray<{ value: TopbarColor; class: string }> = [
  { value: 'white', class: 'bg-white' },
  { value: 'topbar1', class: 'bg-[#F5F6F8]' },
  { value: 'topbar2', class: 'bg-[#0A1B39]' },
  { value: 'topbar3', class: 'bg-[#2E37A4]' },
  { value: 'topbar4', class: 'bg-[#00D3C7]' },
  { value: 'topbar5', class: 'bg-[#2F80ED]' },
  { value: 'topbar6', class: 'bg-[#6610f2]' },
];

export const GRADIENT_TOPBAR_COLORS: ReadonlyArray<{ value: TopbarColor; class: string }> = [
  { value: 'gradienttopbar1', class: 'bg-gradient-to-r from-[#6610f2] to-[#2E37A4]' },
  { value: 'gradienttopbar2', class: 'bg-gradient-to-r from-[#2E37A4] to-[#6610f2]' },
  { value: 'gradienttopbar3', class: 'bg-gradient-to-r from-[#00D3C7] to-[#2E37A4]' },
  { value: 'gradienttopbar4', class: 'bg-gradient-to-r from-[#0A1B39] to-[#334564]' },
  { value: 'gradienttopbar5', class: 'bg-gradient-to-r from-[#6f42c1] to-[#2E37A4]' },
  { value: 'gradienttopbar6', class: 'bg-gradient-to-r from-[#fd7e14] to-[#2E37A4]' },
  { value: 'gradienttopbar7', class: 'bg-gradient-to-r from-[#2F80ED] to-[#00D3C7]' },
];

export const THEME_COLORS: ReadonlyArray<{ value: ThemeColor; class: string }> = [
  { value: 'primary', class: 'bg-[#2E37A4]' },
  { value: 'secondary', class: 'bg-[#00D3C7]' },
  { value: 'orange', class: 'bg-[#fd7e14]' },
  { value: 'teal', class: 'bg-[#20c997]' },
  { value: 'purple', class: 'bg-[#6f42c1]' },
  { value: 'indigo', class: 'bg-[#6610f2]' },
  { value: 'info', class: 'bg-[#2F80ED]' },
];
