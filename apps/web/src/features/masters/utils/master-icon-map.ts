/**
 * @fileoverview Animated Icon Mapping Helper for Enterprise Masters Registry
 * @module features/masters/utils/master-icon-map
 */

import type { EloviraIconKey } from '@elovira/ui/icons';
import { resolveMasterEntryAnimatedIconKey } from '@/config/animated-icon-map';

/** Resolves the proprietary Elovira animated icon key for a Masters catalog entry. */
export function resolveMasterIcon(masterKey?: string): EloviraIconKey {
  if (!masterKey) return 'masters';
  return resolveMasterEntryAnimatedIconKey(masterKey) ?? 'masters';
}
