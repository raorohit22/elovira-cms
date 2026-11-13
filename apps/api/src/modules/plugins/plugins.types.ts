/**
 * @fileoverview Module, Package & Plugin Management Types (Module 31)
 * @module modules/plugins/plugins.types
 * @description
 * Defines data structures and lifecycle states for modular enterprise plugins,
 * semver version contracts, extension hook registries, and dynamic capability injection.
 *
 * @enterprise-standard MNC Enterprise Extensibility & Plugin Architecture Standard
 */

export type PluginStatus = 'installed' | 'active' | 'disabled' | 'uninstalled';

export interface PluginManifestRecord {
  id: string;
  name: string;
  version: string; // e.g. '1.2.0'
  description?: string;
  author?: string;
  dependencies?: Record<string, string>;
  extensionHooks?: string[]; // e.g. ['beforeUserCreated', 'afterInvoicePaid']
  status: PluginStatus;
  tenantId: string;
  installedAt: Date;
  activatedAt?: Date;
}
