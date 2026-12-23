/**
 * @fileoverview Client-Side Global Search Command Palette UI State Store
 * @module store/global-search
 */

import { create } from 'zustand';
import type { CommandCenterMode } from '@elovira/contracts';

interface GlobalSearchUiState {
  isOpen: boolean;
  queryText: string;
  mode: CommandCenterMode;
  shortcutKey: string;
  openSearch: (seedQuery?: string, mode?: CommandCenterMode) => void;
  setQueryText: (queryText: string) => void;
  setMode: (mode: CommandCenterMode) => void;
  setShortcutKey: (key: string) => void;
  closeSearch: () => void;
  toggleSearch: () => void;
}

export const useGlobalSearchStore = create<GlobalSearchUiState>()((set) => ({
  isOpen: false,
  queryText: '',
  mode: 'all',
  shortcutKey: 'k',
  openSearch: (seedQuery, mode) =>
    set((state) => ({
      isOpen: true,
      queryText: typeof seedQuery === 'string' ? seedQuery : state.queryText,
      mode: mode ?? state.mode,
    })),
  setQueryText: (queryText) => set({ queryText }),
  setMode: (mode) => set({ mode }),
  setShortcutKey: (shortcutKey) =>
    set({ shortcutKey: (shortcutKey || 'k').toLowerCase().slice(0, 1) }),
  closeSearch: () => set({ isOpen: false }),
  toggleSearch: () => set((state) => ({ isOpen: !state.isOpen })),
}));
