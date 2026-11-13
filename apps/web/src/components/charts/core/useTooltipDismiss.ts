/**
 * @file useTooltipDismiss.ts
 * @description Automatically dismisses chart tooltips on page scroll, resize, blur, and pointerleave.
 *
 * @module components/charts/core/useTooltipDismiss
 */

import { useEffect, useRef, type RefObject } from 'react';

export interface TooltipDismissArgs {
  plot: RefObject<HTMLElement | null | undefined>;
  data: unknown;
  close: () => void;
}

export function useTooltipDismiss({ plot, data, close }: TooltipDismissArgs): void {
  const closeRef = useRef(close);
  closeRef.current = close;

  // Global window listeners
  useEffect(() => {
    const dismiss = () => closeRef.current();
    const onVisibility = () => {
      if (document.hidden) closeRef.current();
    };

    window.addEventListener('scroll', dismiss, { capture: true, passive: true });
    window.addEventListener('resize', dismiss);
    window.addEventListener('blur', dismiss);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('scroll', dismiss, { capture: true });
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('blur', dismiss);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Plot element pointerleave listener
  useEffect(() => {
    const el = plot.current;
    if (!el) return;
    const dismiss = () => closeRef.current();
    el.addEventListener('pointerleave', dismiss);
    return () => {
      el.removeEventListener('pointerleave', dismiss);
    };
  }, [plot]);

  // Data change dismissal
  useEffect(() => {
    closeRef.current();
  }, [data]);
}
