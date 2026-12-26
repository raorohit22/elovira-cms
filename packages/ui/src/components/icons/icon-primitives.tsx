/**
 * @file icon-primitives.tsx
 * @description Reusable SVG artboard canvas, scoped gradient `<defs>` helper (`useId()`),
 * and accessibility/reduced-motion primitives shared by all proprietary Elovira animated icons.
 */

import { useId, type ReactNode } from "react";
import { cn } from "../../utils/cn";
import {
  ICON_SIZE_PRESETS,
  type AnimatedIconProps,
  type EloviraIconKey,
  type IconAnimationMode,
  type IconSizeVariant,
} from "./icon-types";

/** Resolves final pixel dimension from explicit `size`, preset `sizeVariant`, or `24px` default. */
export function resolveIconPixelSize(size?: number, sizeVariant?: IconSizeVariant): number {
  if (typeof size === "number" && Number.isFinite(size) && size > 0) {
    return size;
  }
  return sizeVariant ? ICON_SIZE_PRESETS[sizeVariant] : ICON_SIZE_PRESETS.sidebar;
}

export interface IconDefIds {
  blue: string;
  indigo: string;
  teal: string;
  surface: string;
}

/**
 * Generates collision-free SVG gradient IDs per rendered icon instance via React `useId()`
 * so sidebar, drawer, light, and dark instances never clobber each other's `<defs>`.
 */
export function useIconDefIds(): IconDefIds {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const prefix = `elv-ico-${raw}`;
  return {
    blue: `${prefix}-blue`,
    indigo: `${prefix}-indigo`,
    teal: `${prefix}-teal`,
    surface: `${prefix}-surface`,
  };
}

/** Shared Elovira Royal Blue + Indigo + Clinical Teal gradient definitions aligned to CSS tokens. */
export function EloviraBrandDefs({ ids }: { ids: IconDefIds }) {
  return (
    <defs>
      <linearGradient id={ids.blue} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--elv-icon-blue-start, #3b82f6)" />
        <stop offset="100%" stopColor="var(--elv-icon-blue-end, #2563eb)" />
      </linearGradient>
      <linearGradient id={ids.indigo} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--elv-icon-indigo-start, #6366f1)" />
        <stop offset="100%" stopColor="var(--elv-icon-indigo-end, #4f46e5)" />
      </linearGradient>
      <linearGradient id={ids.teal} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--elv-icon-teal-start, #14b8a6)" />
        <stop offset="100%" stopColor="var(--elv-icon-teal-end, #0d9488)" />
      </linearGradient>
      <linearGradient id={ids.surface} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--elv-icon-surface, #dbeafe)" />
        <stop offset="100%" stopColor="var(--elv-icon-surface-indigo, #e0e7ff)" />
      </linearGradient>
    </defs>
  );
}

interface EloviraSvgCanvasProps extends AnimatedIconProps {
  iconKey: EloviraIconKey;
  children: ReactNode;
}

/**
 * Standardized `32x32` artboard wrapper (28x28 safe live area + 2px animation bleed guard)
 * handling playback data attributes, keyboard/hover CSS hooks, active states, and ARIA roles.
 */
export function EloviraSvgCanvas({
  iconKey,
  size,
  sizeVariant,
  animationMode = "hover",
  active = false,
  isAnimating = false,
  reducedMotion = false,
  title,
  className,
  children,
}: EloviraSvgCanvasProps) {
  const px = resolveIconPixelSize(size, sizeVariant);
  const resolvedMode: IconAnimationMode = reducedMotion ? "none" : animationMode;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={px}
      height={px}
      fill="none"
      data-slot="elovira-animated-icon"
      data-icon-key={iconKey}
      data-animation={resolvedMode}
      data-active={active ? "true" : "false"}
      data-animating={isAnimating && !reducedMotion ? "true" : "false"}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      className={cn("elv-anim-icon", className)}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}
