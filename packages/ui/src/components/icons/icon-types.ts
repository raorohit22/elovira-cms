/**
 * @file icon-types.ts
 * @description Strongly typed contracts, size presets, and catalog metadata contracts
 * for Elovira's proprietary custom animated SVG icon system (Batches 1–3, Masters & Module Submenus: 79 total icons).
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

/** Canonical semantic keys for Batch 1 core clinical & master icons (7). */
export type Batch1IconKey =
  | "patients"
  | "doctors"
  | "appointments"
  | "encounters"
  | "prescriptions"
  | "medical_records"
  | "masters";

/** Canonical semantic keys for Batch 2 diagnostics, pharmacy, nursing & ops icons (13). */
export type Batch2IconKey =
  | "vitals"
  | "telehealth"
  | "health_checkup"
  | "queue"
  | "kiosk"
  | "duty_roster"
  | "services"
  | "branches"
  | "pharmacy"
  | "inventory"
  | "purchase"
  | "lab"
  | "radiology";

/** Canonical semantic keys for Batch 3 finance, workforce, governance & platform icons (17). */
export type Batch3IconKey =
  | "billing"
  | "payments"
  | "accounts"
  | "expenses"
  | "insurance_claims"
  | "assets"
  | "employees"
  | "payroll"
  | "users"
  | "roles"
  | "security"
  | "setup"
  | "appearance"
  | "notifications"
  | "reports"
  | "support"
  | "dashboard";

/** Canonical semantic keys for Masters catalog sub-items (13). */
export type MasterDomainIconKey =
  | "globe"
  | "regions"
  | "cities"
  | "specialties"
  | "qualifications"
  | "allergens"
  | "procedures"
  | "blood_groups"
  | "uoms"
  | "routes"
  | "specimens"
  | "taxes"
  | "tags";

/** Canonical semantic keys for non-Masters module & submenu workflows (29). */
export type ModuleSubmenuIconKey =
  | "inbox_requests"
  | "reviews"
  | "clinical_notes"
  | "insights"
  | "critical_alerts"
  | "medical_camps"
  | "templates"
  | "paper_sizes"
  | "printer"
  | "pdf_doc"
  | "spreadsheet"
  | "history"
  | "upload"
  | "expiry_alerts"
  | "transfers"
  | "suppliers"
  | "signature"
  | "bank"
  | "attendance"
  | "leaves"
  | "holidays"
  | "working_hours"
  | "simulator"
  | "network"
  | "messages"
  | "delete_requests"
  | "preferences"
  | "languages"
  | "backup";

/** Union of all registered Elovira animated icon keys (79 curated enterprise icons). */
export type EloviraIconKey =
  | Batch1IconKey
  | Batch2IconKey
  | Batch3IconKey
  | MasterDomainIconKey
  | ModuleSubmenuIconKey;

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

/** Semantic business domain category used by dev catalogs & module mappers. */
export type IconCategory =
  | "clinical"
  | "operations"
  | "diagnostics"
  | "finance"
  | "platform";

/** Descriptive catalog metadata used by registries and dev inspection tools. */
export interface IconCatalogMeta {
  key: EloviraIconKey;
  label: string;
  batch: 1 | 2 | 3;
  category: IconCategory;
  modules: readonly string[];
  motionSummary: string;
}
