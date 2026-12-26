/**
 * @fileoverview Centralized Enterprise Motion Tokens, Easing Curves & Stagger Helpers
 * @module config/motion
 * @description
 * Single source of truth for hardware-accelerated drawer, sidebar, accordion,
 * and flyout timings paired with `apps/web/src/styles/motion.css`.
 */

import type { CSSProperties } from 'react';

export const MOTION_TIMING = {
  microMs: 150,
  flyoutMs: 180,
  overlayEnterMs: 240,
  overlayExitMs: 200,
  accordionMs: 240,
  shellResizeMs: 260,
  drawerEnterMs: 320,
  drawerExitMs: 240,
  staggerStepMs: 26,
  staggerMaxItems: 10,
} as const;

export const MOTION_EASING = {
  outExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
  exitAccelerate: 'cubic-bezier(0.4, 0, 1, 1)',
  standard: 'cubic-bezier(0.22, 1, 0.36, 1)',
} as const;

export const MOTION_CLASSES = {
  drawerStaggerItem: 'elovira-drawer-stagger-item',
  accordion: 'elovira-accordion',
  accordionInner: 'elovira-accordion-inner',
  navRow: 'elovira-nav-row',
  navActiveBar: 'elovira-nav-active',
  navIcon: 'elovira-nav-icon',
  flyoutSurface: 'elovira-flyout-enter',
  shellAside: 'elovira-shell-aside',
  shellWorkspace: 'elovira-shell-workspace',
  tooltipTarget: 'elovira-tooltip-target',
} as const;

/**
 * Generates deterministic GPU-safe CSS stagger delays for navigation items
 * inside slide-over drawers, capped cleanly to avoid delayed interaction on long menus.
 */
export function getDrawerStaggerStyle(index: number, isDrawer: boolean): CSSProperties | undefined {
  if (!isDrawer) return undefined;
  const clamped = Math.min(Math.max(index, 0), MOTION_TIMING.staggerMaxItems);
  return {
    '--motion-stagger-delay': `${clamped * MOTION_TIMING.staggerStepMs}ms`,
  } as CSSProperties;
}
