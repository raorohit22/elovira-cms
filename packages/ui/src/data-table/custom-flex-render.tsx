/**
 * @file custom-flex-render.tsx
 * @description Pure custom renderer evaluating functional or static cell/header components.
 *
 * Replaces external rendering utilities with a zero-dependency, type-safe implementation.
 *
 * Architecture Notes:
 * - Pure rendering utility with no side effects (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 */

import React from 'react';

/**
 * Flexibly renders a component or static node with a provided context.
 *
 * @param Comp - Functional component or static ReactNode
 * @param context - Context arguments passed to functional component
 * @returns Evaluated ReactNode
 */
export function flexRender<TProps extends object>(
  Comp: React.ReactNode | ((props: TProps) => React.ReactNode),
  context: TProps,
): React.ReactNode {
  if (typeof Comp === 'function') {
    return Comp(context);
  }
  return Comp;
}
