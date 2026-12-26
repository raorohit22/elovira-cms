/**
 * @fileoverview Hook synchronizing route navigation with Active Module & dynamic Sidebar sections
 * @module hooks/use-active-module-navigation
 */

import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router';
import { MODULE_MAP } from '@/config/module-registry';
import {
  canAccessModule,
  getDefaultModuleForUser,
  resolveModuleForPath,
  resolveModuleSidebarSections,
} from '@/config/module-navigation-resolvers';
import { useCurrentUser } from '@/hooks/use-permissions';
import { useMasterRegistry } from '@/lib/hooks/use-masters';
import type { PermissionSubject } from '@/lib/permissions';
import { useModuleStore } from '@/store/module-navigation';

/**
 * Switches active module back to Registrations (when accessible) so BrandLogo clicks
 * restore the Registrations workspace and Dashboard sidebar view consistently.
 */
export function resetToHomeModule(user: PermissionSubject | null): void {
  const { setActiveModuleId } = useModuleStore.getState();
  const registrationsMod = MODULE_MAP.get('registrations');
  if (registrationsMod && canAccessModule(registrationsMod, user)) {
    setActiveModuleId('registrations');
    return;
  }
  setActiveModuleId(getDefaultModuleForUser(user));
}

/**
 * Resolves the current module ID from URL + persisted store, synchronizes URL changes into Zustand,
 * conditionally loads `/masters/registry` when Masters is active, and returns filtered NavSections.
 */
export function useActiveModuleNavigation() {
  const location = useLocation();
  const user = useCurrentUser();
  const storedModuleId = useModuleStore((s) => s.activeModuleId);
  const syncModuleFromPath = useModuleStore((s) => s.syncModuleFromPath);

  useEffect(() => {
    syncModuleFromPath(location.pathname, user);
  }, [location.pathname, user, syncModuleFromPath]);

  // Synchronous derivation keeps SSR/static-markup rendering deterministic on initial paint
  const activeModuleId = useMemo(
    () => resolveModuleForPath(location.pathname, storedModuleId, user),
    [location.pathname, storedModuleId, user],
  );

  const isMastersActive = activeModuleId === 'masters';
  const masterQuery = useMasterRegistry(isMastersActive);

  const visibleSections = useMemo(
    () => resolveModuleSidebarSections(activeModuleId, user, masterQuery.data),
    [activeModuleId, user, masterQuery.data],
  );

  return {
    activeModuleId,
    visibleSections,
    isMastersLoading: isMastersActive && masterQuery.isLoading,
  };
}
