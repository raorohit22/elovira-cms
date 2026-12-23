/**
 * @fileoverview Global Keyboard Shortcut Hook for Enterprise Command Search (`Ctrl+K` / Custom)
 * @module features/global-search/hooks/useGlobalSearchShortcut
 */

import { useEffect } from 'react';
import { useGlobalSearchStore } from '@/store/global-search';

/** Returns platform-appropriate keyboard shortcut tokens (`['⌘', 'K']` vs `['Ctrl', 'K']`). */
export function getGlobalSearchShortcutTokens(): readonly string[] {
  const shortcutKey = useGlobalSearchStore.getState().shortcutKey || 'k';
  const keyLabel = shortcutKey.toUpperCase();
  if (typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)) {
    return ['⌘', keyLabel];
  }
  return ['Ctrl', keyLabel];
}

/**
 * Registers a singleton global `Ctrl/Cmd + <shortcutKey>` (plus fallback `Ctrl/Cmd + K`)
 * listener while authenticated and unlocked.
 */
export function useGlobalSearchShortcut(enabled: boolean): void {
  const toggleSearch = useGlobalSearchStore((s) => s.toggleSearch);
  const shortcutKey = useGlobalSearchStore((s) => s.shortcutKey);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      const isModifier = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
      const pressed = event.key.toLowerCase();
      if (!isModifier || (pressed !== 'k' && pressed !== shortcutKey)) return;

      event.preventDefault();
      toggleSearch();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, shortcutKey, toggleSearch]);
}
