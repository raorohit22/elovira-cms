/**
 * @fileoverview Module, Package & Plugin Management Service (Module 31)
 * @module modules/plugins/plugins.service
 * @description
 * Implements enterprise microkernel extensibility:
 * - Dynamic plugin registration & validation
 * - Lifecycle state machine (installed -> active -> disabled -> uninstalled)
 * - Extension hook discovery and event dispatching
 * - Tenant-level isolation for custom extensions
 *
 * @enterprise-standard MNC Enterprise Plugin & Modular Extension Standard
 */

import { Injectable, Logger, ConflictException, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import { PluginManifestRecord } from './plugins.types';
import { RegisterPluginDto } from './dtos/register-plugin.dto';

@Injectable()
export class PluginsService {
  private readonly logger = new Logger(PluginsService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // tenantId -> Map<pluginId, PluginManifestRecord>
  private readonly plugins = new Map<string, Map<string, PluginManifestRecord>>();

  /**
   * Installs and registers a new modular plugin manifest.
   *
   * @param tenantId - Calling tenant domain scope.
   * @param dto - Plugin manifest configuration.
   */
  async installPlugin(tenantId: string, dto: RegisterPluginDto): Promise<PluginManifestRecord> {
    let tenantPlugins = this.plugins.get(tenantId);
    if (!tenantPlugins) {
      tenantPlugins = new Map();
      this.plugins.set(tenantId, tenantPlugins);
    }

    const existing = Array.from(tenantPlugins.values()).find((p) => p.name === dto.name);
    if (existing) {
      throw new ConflictException(`Plugin '${dto.name}' is already installed for tenant '${tenantId}'`);
    }

    const plugin: PluginManifestRecord = {
      id: `plg_${crypto.randomBytes(8).toString('hex')}`,
      name: dto.name,
      version: dto.version,
      description: dto.description,
      author: dto.author,
      dependencies: dto.dependencies,
      extensionHooks: dto.extensionHooks || [],
      status: 'installed',
      tenantId,
      installedAt: new Date(),
    };

    tenantPlugins.set(plugin.id, plugin);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO plugin_manifests (id, name, version, description, author, dependencies, extension_hooks, status, tenant_id, installed_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO UPDATE
           SET status = EXCLUDED.status`,
          [plugin.id, plugin.name, plugin.version, plugin.description || null, plugin.author || null, JSON.stringify(plugin.dependencies || {}), plugin.extensionHooks || [], plugin.status, tenantId, plugin.installedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[PluginsService] DB plugin write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[PluginsService] Installed plugin '${plugin.name}' v${plugin.version} (${plugin.id}) for tenant: ${tenantId}`);
    return plugin;
  }

  /**
   * Lists all plugins installed for a tenant.
   */
  async listPlugins(tenantId: string): Promise<PluginManifestRecord[]> {
    const tenantPlugins = this.plugins.get(tenantId);
    return tenantPlugins ? Array.from(tenantPlugins.values()) : [];
  }

  /**
   * Activates or disables an installed plugin.
   *
   * @param tenantId - Tenant scope.
   * @param pluginId - Target plugin identifier.
   * @param activate - Boolean flag.
   */
  async togglePlugin(tenantId: string, pluginId: string, activate: boolean): Promise<PluginManifestRecord> {
    const tenantPlugins = this.plugins.get(tenantId);
    const plugin = tenantPlugins ? tenantPlugins.get(pluginId) : null;

    if (!plugin) {
      throw new NotFoundException(`Plugin '${pluginId}' not found for tenant '${tenantId}'`);
    }

    plugin.status = activate ? 'active' : 'disabled';
    if (activate) {
      plugin.activatedAt = new Date();
    }

    this.logger.log(`[PluginsService] Set plugin ${plugin.name} (${pluginId}) status to '${plugin.status}'`);
    return plugin;
  }

  /**
   * Uninstalls a plugin from the tenant scope.
   */
  async uninstallPlugin(tenantId: string, pluginId: string): Promise<void> {
    const tenantPlugins = this.plugins.get(tenantId);
    const plugin = tenantPlugins ? tenantPlugins.get(pluginId) : null;

    if (!plugin) {
      throw new NotFoundException(`Plugin '${pluginId}' not found for tenant '${tenantId}'`);
    }

    tenantPlugins.delete(pluginId);
    this.logger.log(`[PluginsService] Uninstalled plugin '${plugin.name}' (${pluginId})`);
  }

  /**
   * Retrieves active plugins registered for a specific extension hook.
   */
  async getHookSubscribers(tenantId: string, hookName: string): Promise<string[]> {
    const tenantPlugins = this.plugins.get(tenantId);
    if (!tenantPlugins) return [];

    return Array.from(tenantPlugins.values())
      .filter((p) => p.status === 'active' && p.extensionHooks?.includes(hookName))
      .map((p) => p.name);
  }
}
