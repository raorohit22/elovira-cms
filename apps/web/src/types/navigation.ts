/**
 * @fileoverview Centralized Permission-Aware Navigation Types
 * @module types/navigation
 */

import type { ComponentType } from 'react';
import type { EloviraIconKey } from '@elovira/ui/icons';

export type NavAccessPolicy = 'permissions' | 'authenticated' | 'public';

export interface NavItem {
  id: string;
  title: string;
  path?: string;
  /** Semantic `@elovira/ui/icons` key (or optional component fallback for specialized custom slots). */
  icon?: EloviraIconKey | ComponentType<{ className?: string }>;
  badge?: string;
  /** Explicit access policy; defaults to `'permissions'` (fail-closed if no `requiredPermissions`). */
  accessPolicy?: NavAccessPolicy;
  /** Required permissions evaluated against user's effective grants. */
  requiredPermissions?: readonly string[];
  /** Evaluation strategy for `requiredPermissions` (`all` by default, or `any`). */
  permissionMode?: 'all' | 'any';
  /** Optional role allow-list strictly for role-specific workstation separation. */
  requiredRoles?: readonly string[];
  /** Optional role exclusion filter. */
  excludeRoles?: readonly string[];
  /** Nested submenu items; parent disappears automatically if all children filter out. */
  children?: readonly NavItem[];
}

export interface NavSection {
  id: string;
  sectionTitle: string;
  accessPolicy?: NavAccessPolicy;
  requiredPermissions?: readonly string[];
  requiredRoles?: readonly string[];
  items: readonly NavItem[];
}
