/**
 * @fileoverview Personal Command Center Preferences Repository (`user_command_preferences`)
 * @module modules/search/repositories/command-preferences.repository
 */

import * as crypto from 'crypto';
import { Injectable } from '@nestjs/common';
import type {
  CommandCenterPreferences,
  GlobalSearchCategory,
  RecentCommandEntry,
  SavedSearchPreset,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';

const DEFAULT_PREFERENCES: CommandCenterPreferences = {
  pinnedCommandIds: [],
  recentCommands: [],
  savedSearches: [],
  preferredCategories: ['patients', 'appointments', 'clinical', 'staff', 'finance', 'administration', 'other'],
  shortcutKey: 'k',
};

@Injectable()
export class CommandPreferencesRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async getPreferences(tenantId: string, userId: string): Promise<CommandCenterPreferences> {
    if (!this.dbService.getPool?.()) return { ...DEFAULT_PREFERENCES };

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT pinned_commands, recent_commands, saved_searches, preferred_categories, shortcut_key
       FROM user_command_preferences WHERE tenant_id = $1 AND user_id = $2 LIMIT 1`,
      [tenantId, userId],
      tenantId,
    );

    const row = res.rows[0];
    if (!row) return { ...DEFAULT_PREFERENCES };

    return {
      pinnedCommandIds: Array.isArray(row.pinned_commands) ? row.pinned_commands.map(String) : [],
      recentCommands: Array.isArray(row.recent_commands) ? (row.recent_commands as RecentCommandEntry[]) : [],
      savedSearches: Array.isArray(row.saved_searches) ? (row.saved_searches as SavedSearchPreset[]) : [],
      preferredCategories:
        Array.isArray(row.preferred_categories) && row.preferred_categories.length > 0
          ? (row.preferred_categories as Array<Exclude<GlobalSearchCategory, 'all'>>)
          : DEFAULT_PREFERENCES.preferredCategories,
      shortcutKey: typeof row.shortcut_key === 'string' && row.shortcut_key ? row.shortcut_key.toLowerCase() : 'k',
    };
  }

  async savePreferences(
    tenantId: string,
    userId: string,
    patch: Partial<CommandCenterPreferences>,
  ): Promise<CommandCenterPreferences> {
    const current = await this.getPreferences(tenantId, userId);
    const merged: CommandCenterPreferences = {
      pinnedCommandIds: (patch.pinnedCommandIds ?? current.pinnedCommandIds).slice(0, 12),
      recentCommands: (patch.recentCommands ?? current.recentCommands).slice(0, 12),
      savedSearches: (patch.savedSearches ?? current.savedSearches).slice(0, 20),
      preferredCategories:
        patch.preferredCategories?.length ? patch.preferredCategories : current.preferredCategories,
      shortcutKey: (patch.shortcutKey || current.shortcutKey || 'k').toLowerCase().slice(0, 16),
    };

    if (!this.dbService.getPool?.()) return merged;

    const id = `ucp_${crypto.randomBytes(8).toString('hex')}`;
    await this.dbService.query(
      `INSERT INTO user_command_preferences (
         id, tenant_id, user_id, pinned_commands, recent_commands, saved_searches, preferred_categories, shortcut_key, updated_at
       ) VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6::jsonb, $7::jsonb, $8, NOW())
       ON CONFLICT (tenant_id, user_id) DO UPDATE
       SET pinned_commands = EXCLUDED.pinned_commands,
           recent_commands = EXCLUDED.recent_commands,
           saved_searches = EXCLUDED.saved_searches,
           preferred_categories = EXCLUDED.preferred_categories,
           shortcut_key = EXCLUDED.shortcut_key,
           updated_at = NOW()`,
      [
        id,
        tenantId,
        userId,
        JSON.stringify(merged.pinnedCommandIds),
        JSON.stringify(merged.recentCommands),
        JSON.stringify(merged.savedSearches),
        JSON.stringify(merged.preferredCategories),
        merged.shortcutKey,
      ],
      tenantId,
    );
    return merged;
  }

  async recordCommandExecution(
    tenantId: string,
    userId: string,
    entry: RecentCommandEntry,
  ): Promise<void> {
    const current = await this.getPreferences(tenantId, userId);
    const deduped = [entry, ...current.recentCommands.filter((c) => c.commandId !== entry.commandId)].slice(0, 10);
    await this.savePreferences(tenantId, userId, { recentCommands: deduped });
  }
}
