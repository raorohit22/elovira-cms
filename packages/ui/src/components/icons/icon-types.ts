/**
 * @file icon-types.ts
 * @description Strongly typed contracts, size presets, and catalog metadata contracts
 * for Elovira's proprietary custom animated SVG icon system.
 */

import type { ComponentType } from "react";

/** Standard preset dimensions aligned across sidebar nav, dashboard cards, and module drawers. */
export const ICON_SIZE_PRESETS = {
  sidebar: 24,
  shortcut: 36,
  module: 48,
} as const;

export type IconSizeVariant = keyof typeof ICON_SIZE_PRESETS;

/** Playback trigger mode controlling when contextual SVG animations run. */
export type IconAnimationMode = "hover" | "active" | "none" | "always";

/** Canonical semantic keys for Batch 1 core clinical & master icons. */
export type Batch1IconKey =
  | "patients"
  | "doctors"
  | "appointments"
  | "encounters"
  | "prescriptions"
  | "medical_records"
  | "masters";

/** Union of all registered Elovira animated icon keys (extended by subsequent batches). */
export type EloviraIconKey = Batch1IconKey;

/** Shared component props supported by every proprietary animated Elovira icon. */
export interface AnimatedIconProps {
  /** Explicit pixel width/height. Overrides `sizeVariant` when supplied. */
  size?: number;
  /** Semantic layout size preset (`sidebar` = 24px, `shortcut` = 36px, `module` = 48px). */
  sizeVariant?: IconSizeVariant;
  /** Controls contextual motion activation. Defaults to `'hover'` (calm/static at rest). */
  animationMode?: IconAnimationMode;
  /** Marks active/selected route state with high-contrast emphasis and indicator highlight. */
  active?: boolean;
  /** Forces playback programmatically (useful for gallery inspection and controlled previews). */
  isAnimating?: boolean;
  /** Disables all keyframe and transition motion when true. */
  reducedMotion?: boolean;
  /** Optional accessible label; promotes SVG from `aria-hidden` to `role="img"` + `<title>`. */
  title?: string;
  /** Additional utility classes merged onto the root `<svg>` element. */
  className?: string;
}

export type AnimatedIconComponent = ComponentType<AnimatedIconProps>;

/** Descriptive catalog metadata used by registries and dev inspection tools. */
export interface IconCatalogMeta {
  key: EloviraIconKey;
  label: string;
  batch: 1 | 2 | 3;
  category: "clinical" | "operations" | "platform";
  modules: readonly string[];
  motionSummary: string;
}
