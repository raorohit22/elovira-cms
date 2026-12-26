/**
 * @fileoverview Zustand Store for Active Application Module & App-Switcher Drawer State
 * @module store/module-navigation
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PermissionSubject } from '@/lib/permissions';
import type { ModuleId } from '@/config/module-registry';
import { resolveModuleForPath } from '@/config/module-navigation-resolvers';

interface ModuleNavigationState {
  activeModuleId: ModuleId | null;
  modulesDrawerOpen: boolean;
  setActiveModuleId: (moduleId: ModuleId | null) => void;
  openModulesDrawer: () => void;
  closeModulesDrawer: () => void;
  toggleModulesDrawer: () => void;
  setModulesDrawerOpen: (open: boolean) => void;
  syncModuleFromPath: (pathname: string, user: PermissionSubject | null) => void;
}

const noopStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export const useModuleStore = create<ModuleNavigationState>()(
  persist(
    (set, get) => ({
      activeModuleId: null,
      modulesDrawerOpen: false,

      setActiveModuleId: (moduleId) => set({ activeModuleId: moduleId }),
      openModulesDrawer: () => set({ modulesDrawerOpen: true }),
      closeModulesDrawer: () => set({ modulesDrawerOpen: false }),
      toggleModulesDrawer: () => set((s) => ({ modulesDrawerOpen: !s.modulesDrawerOpen })),
      setModulesDrawerOpen: (open) => set({ modulesDrawerOpen: open }),

      syncModuleFromPath: (pathname, user) => {
        const nextModuleId = resolveModuleForPath(pathname, get().activeModuleId, user);
        if (nextModuleId !== get().activeModuleId) {
          set({ activeModuleId: nextModuleId });
        }
      },
    }),
    {
      name: 'elovira_active_module_v1',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' && window.localStorage ? window.localStorage : noopStorage,
      ),
      // Never persist transient drawer open state across full reloads
      partialize: (state) => ({ activeModuleId: state.activeModuleId }),
    },
  ),
);
