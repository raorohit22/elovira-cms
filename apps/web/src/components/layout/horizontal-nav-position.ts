/**
 * @fileoverview Pure Viewport-Bounded Positioning Helpers for Cascading Horizontal Menus
 * @module components/layout/horizontal-nav-position
 */

import type { NavDensity } from '@/features/layout-engine/layout-config';

export const VIEWPORT_EDGE_PADDING = 8;
const MIN_PANEL_HEIGHT = 160;
const FALLBACK_PANEL_WIDTH = 224;

export const FLYOUT_ITEM_DENSITY: Record<NavDensity, string> = {
  compact: 'py-1.5',
  comfortable: 'py-2',
  spacious: 'py-2.5',
};

/** Moves keyboard focus cleanly across scrollable sibling menu items. */
export function focusSiblingMenuItem(current: HTMLElement, delta: -1 | 1): void {
  const list = current.closest('ul');
  if (!list) return;
  const focusables = Array.from(
    list.querySelectorAll<HTMLElement>(':scope > li > [data-hnav-item="true"]'),
  );
  const index = focusables.indexOf(current);
  if (index === -1 || focusables.length === 0) return;
  const target = focusables[(index + delta + focusables.length) % focusables.length];
  target?.focus();
  target?.scrollIntoView?.({ block: 'nearest' });
}

export interface RectLike {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
}

export interface PositionedPanelGeometry {
  top: number;
  left: number;
  maxHeight: number;
  side: 'left' | 'right';
}

/**
 * Computes fixed viewport coordinates and maximum scrollable height for a top-level
 * horizontal bar dropdown so it stays bounded horizontally and vertically within the viewport.
 */
export function computeTopDropdownPosition({
  triggerRect,
  panelWidth,
  panelHeight,
  preferredAlign,
  viewportWidth,
  viewportHeight,
}: {
  triggerRect: RectLike;
  panelWidth: number;
  panelHeight: number;
  preferredAlign: 'left' | 'right';
  viewportWidth: number;
  viewportHeight: number;
}): PositionedPanelGeometry {
  const effectiveWidth = panelWidth > 0 ? panelWidth : FALLBACK_PANEL_WIDTH;
  const maxAllowedTop = Math.max(
    VIEWPORT_EDGE_PADDING,
    viewportHeight - VIEWPORT_EDGE_PADDING - MIN_PANEL_HEIGHT,
  );
  const top = Math.max(VIEWPORT_EDGE_PADDING, Math.min(triggerRect.bottom + 2, maxAllowedTop));
  const availableBelow = Math.max(MIN_PANEL_HEIGHT, viewportHeight - top - VIEWPORT_EDGE_PADDING);
  const maxHeight = availableBelow;

  const fitsRightFromLeftEdge = triggerRect.left + effectiveWidth <= viewportWidth - VIEWPORT_EDGE_PADDING;
  const resolvedSide: 'left' | 'right' =
    preferredAlign === 'right' || !fitsRightFromLeftEdge ? 'right' : 'left';

  const rawLeft =
    resolvedSide === 'right' ? triggerRect.right - effectiveWidth : triggerRect.left;
  const maxLeft = Math.max(VIEWPORT_EDGE_PADDING, viewportWidth - effectiveWidth - VIEWPORT_EDGE_PADDING);
  const left = Math.max(VIEWPORT_EDGE_PADDING, Math.min(rawLeft, maxLeft));

  return {
    top,
    left,
    maxHeight: Math.max(MIN_PANEL_HEIGHT, Math.min(maxHeight, Math.max(panelHeight, maxHeight))),
    side: resolvedSide,
  };
}

/**
 * Computes fixed viewport coordinates for nested cascading flyout menus.
 * Automatically flips horizontally on edge collisions and shifts upward vertically
 * when lower items would clip below the viewport bottom, capping height to keep long
 * submenus scrollable inside the viewport.
 */
export function computeNestedFlyoutPosition({
  anchorRect,
  panelWidth,
  panelHeight,
  preferredSide,
  viewportWidth,
  viewportHeight,
}: {
  anchorRect: RectLike;
  panelWidth: number;
  panelHeight: number;
  preferredSide: 'left' | 'right';
  viewportWidth: number;
  viewportHeight: number;
}): PositionedPanelGeometry {
  const effectiveWidth = panelWidth > 0 ? panelWidth : FALLBACK_PANEL_WIDTH;
  const overlapOffset = 2;

  const rightCandidate = anchorRect.right - overlapOffset;
  const leftCandidate = anchorRect.left - effectiveWidth + overlapOffset;

  let resolvedSide: 'left' | 'right' = preferredSide;
  if (
    preferredSide === 'right' &&
    rightCandidate + effectiveWidth > viewportWidth - VIEWPORT_EDGE_PADDING &&
    anchorRect.left > viewportWidth - anchorRect.right
  ) {
    resolvedSide = 'left';
  } else if (
    preferredSide === 'left' &&
    leftCandidate < VIEWPORT_EDGE_PADDING &&
    viewportWidth - anchorRect.right > anchorRect.left
  ) {
    resolvedSide = 'right';
  }

  const rawLeft = resolvedSide === 'left' ? leftCandidate : rightCandidate;
  const maxLeft = Math.max(VIEWPORT_EDGE_PADDING, viewportWidth - effectiveWidth - VIEWPORT_EDGE_PADDING);
  const left = Math.max(VIEWPORT_EDGE_PADDING, Math.min(rawLeft, maxLeft));

  const viewportBudget = Math.max(MIN_PANEL_HEIGHT, viewportHeight - VIEWPORT_EDGE_PADDING * 2);
  const desiredHeight = Math.min(Math.max(panelHeight, 44), viewportBudget);

  let top = Math.max(VIEWPORT_EDGE_PADDING, anchorRect.top);
  if (top + desiredHeight > viewportHeight - VIEWPORT_EDGE_PADDING) {
    top = Math.max(VIEWPORT_EDGE_PADDING, viewportHeight - VIEWPORT_EDGE_PADDING - desiredHeight);
  }

  const maxHeight = Math.max(MIN_PANEL_HEIGHT, viewportHeight - top - VIEWPORT_EDGE_PADDING);

  return {
    top,
    left,
    maxHeight,
    side: resolvedSide,
  };
}
