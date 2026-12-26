/**
 * @fileoverview Role-Aware Root Redirect Helper for `/<module>` Entry Routes
 * @module router/ModuleRootRedirect
 */

import { Navigate } from 'react-router';
import { MODULE_MAP, type ModuleId } from '@/config/module-registry';
import {
  getDefaultModuleForUser,
  resolveModuleLandingRoute,
} from '@/config/module-navigation-resolvers';
import { MODULE_ROOT_DEFAULTS } from '@/config/module-routes';
import { useCurrentUser } from '@/hooks/use-permissions';

interface ModuleRootRedirectProps {
  moduleId: ModuleId;
}

/** Redirects `/<moduleId>` cleanly to the user's highest-priority authorized submenu inside that module. */
export function ModuleRootRedirect({ moduleId }: ModuleRootRedirectProps) {
  const user = useCurrentUser();
  const mod = MODULE_MAP.get(moduleId);
  if (mod) {
    return <Navigate to={resolveModuleLandingRoute(mod, user)} replace />;
  }
  const fallbackId = getDefaultModuleForUser(user);
  const fallbackTarget = fallbackId ? MODULE_ROOT_DEFAULTS[fallbackId] : '/';
  return <Navigate to={fallbackTarget} replace />;
}
