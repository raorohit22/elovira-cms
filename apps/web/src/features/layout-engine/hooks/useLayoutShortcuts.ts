/**
 * @fileoverview Global Keyboard Shortcut Hook for Enterprise Layout Engine
 * @module features/layout-engine/hooks/useLayoutShortcuts
 */

import { useEffect } from 'react';
import { useLayoutStore } from '@/store/layout';

/** Returns true when keyboard focus resides inside an editable control. */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tagName = target.tagName.toUpperCase();
  return tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT';
}

/**
 * Registers global `Alt+B` keyboard shortcut to toggle the active drawer (`hidden` mode
 * or mobile viewport) or toggle the desktop sidebar collapse state (`default`/`full-width`).
 */
export function useLayoutShortcuts(): void {
  const layoutMode = useLayoutStore((s) => s.layoutMode);
  const toggleDrawer = useLayoutStore((s) => s.toggleDrawer);
  const toggleDesktopCollapse = useLayoutStore((s) => s.toggleDesktopCollapse);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== 'b') return;

      event.preventDefault();
      const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 1024 : true;
      if (!isDesktop || layoutMode === 'hidden' || layoutMode === 'horizontal') {
        toggleDrawer();
        return;
      }
      if (layoutMode === 'default' || layoutMode === 'full-width') {
        toggleDesktopCollapse();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [layoutMode, toggleDrawer, toggleDesktopCollapse]);
}
