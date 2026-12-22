/**
 * @fileoverview Persistence Repository for Saved Table Views & Filter Presets (`user_table_views`)
 * @module modules/preferences/repositories/preferences.repository
 */

import { randomUUID } from 'node:crypto';
import { Injectable, Optional } from '@nestjs/common';
import type { SavedTableView, SavedViewKind, SavedViewScope, TableViewState } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';

interface SavedViewRow {
  id: string;
  tenant_id: string;
  user_id: string;
  module_key: string;
  kind: SavedViewKind;
  scope: SavedViewScope;
  name: string;
  state_json: TableViewState | string;
  is_default: boolean;
  created_at: string | Date;
  updated_at: string | Date;
}

const DISALLOWED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/** Strips prototype-pollution keys from arbitrary JSON payloads prior to persistence. */
export function sanitizeViewState(raw: unknown): TableViewState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (DISALLOWED_KEYS.has(key)) continue;
    if (Array.isArray(val)) {
      out[key] = val.map((item) =>
        item && typeof item === 'object' ? sanitizeViewState(item) : item,
      );
    } else if (val && typeof val === 'object') {
      out[key] = sanitizeViewState(val);
    } else {
      out[key] = val;
    }
  }
  return out as TableViewState;
}

function mapRow(row: SavedViewRow): SavedTableView {
  const parsedState =
    typeof row.state_json === 'string'
      ? (JSON.parse(row.state_json) as TableViewState)
      : row.state_json || {};
  return {
    id: String(row.id),
    tenantId: String(row.tenant_id),
    userId: String(row.user_id),
    moduleKey: String(row.module_key),
    kind: row.kind === 'filter' ? 'filter' : 'table',
    scope: row.scope === 'organization' ? 'organization' : 'personal',
    name: String(row.name),
    state: sanitizeViewState(parsedState),
    isDefault: Boolean(row.is_default),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

@Injectable()
export class PreferencesRepository {
  private readonly memoryStore = new Map<string, SavedTableView>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  private hasDb(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  async findById(tenantId: string, id: string): Promise<SavedTableView | null> {
    if (!this.hasDb()) {
      const hit = this.memoryStore.get(id);
      return hit && hit.tenantId === tenantId ? hit : null;
    }
    const res = await this.dbService!.query<SavedViewRow>(
      `SELECT id, tenant_id, user_id, module_key, kind, scope, name, state_json, is_default, created_at, updated_at
       FROM user_table_views
       WHERE tenant_id = $1 AND id = $2
       LIMIT 1`,
      [tenantId, id],
      tenantId,
    );
    return res.rows[0] ? mapRow(res.rows[0]) : null;
  }

  async listAccessibleViews(
    tenantId: string,
    userId: string,
    moduleKey?: string,
    kind?: SavedViewKind,
  ): Promise<SavedTableView[]> {
    if (!this.hasDb()) {
      return Array.from(this.memoryStore.values())
        .filter(
          (v) =>
            v.tenantId === tenantId &&
            (v.userId === userId || v.scope === 'organization') &&
            (!moduleKey || v.moduleKey === moduleKey) &&
            (!kind || v.kind === kind),
        )
        .sort((a, b) => a.name.localeCompare(b.name));
    }

    const conditions = ['tenant_id = $1', `(user_id = $2 OR scope = 'organization')`];
    const params: unknown[] = [tenantId, userId];

    if (moduleKey) {
      params.push(moduleKey);
      conditions.push(`module_key = $${params.length}`);
    }
    if (kind) {
      params.push(kind);
      conditions.push(`kind = $${params.length}`);
    }

    const res = await this.dbService!.query<SavedViewRow>(
      `SELECT id, tenant_id, user_id, module_key, kind, scope, name, state_json, is_default, created_at, updated_at
       FROM user_table_views
       WHERE ${conditions.join(' AND ')}
       ORDER BY scope DESC, is_default DESC, name ASC`,
      params,
      tenantId,
    );
    return res.rows.map(mapRow);
  }

  async upsertView(input: {
    tenantId: string;
    userId: string;
    moduleKey: string;
    kind: SavedViewKind;
    scope: SavedViewScope;
    name: string;
    state: TableViewState;
    isDefault: boolean;
  }): Promise<SavedTableView> {
    const cleanState = sanitizeViewState(input.state);
    const nowIso = new Date().toISOString();

    if (!this.hasDb()) {
      if (input.isDefault) {
        for (const existing of this.memoryStore.values()) {
          if (
            existing.tenantId === input.tenantId &&
            existing.userId === input.userId &&
            existing.moduleKey === input.moduleKey &&
            existing.kind === input.kind &&
            existing.scope === input.scope
          ) {
            existing.isDefault = false;
          }
        }
      }
      const match = Array.from(this.memoryStore.values()).find(
        (v) =>
          v.tenantId === input.tenantId &&
          v.userId === input.userId &&
          v.moduleKey === input.moduleKey &&
          v.kind === input.kind &&
          v.scope === input.scope &&
          v.name === input.name,
      );
      const id = match?.id || `view_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
      const record: SavedTableView = {
        id,
        tenantId: input.tenantId,
        userId: input.userId,
        moduleKey: input.moduleKey,
        kind: input.kind,
        scope: input.scope,
        name: input.name,
        state: cleanState,
        isDefault: input.isDefault,
        createdAt: match?.createdAt || nowIso,
        updatedAt: nowIso,
      };
      this.memoryStore.set(id, record);
      return record;
    }

    if (input.isDefault) {
      await this.dbService!.query(
        `UPDATE user_table_views
         SET is_default = FALSE, updated_at = NOW()
         WHERE tenant_id = $1 AND user_id = $2 AND module_key = $3 AND kind = $4 AND scope = $5 AND is_default = TRUE`,
        [input.tenantId, input.userId, input.moduleKey, input.kind, input.scope],
        input.tenantId,
      );
    }

    const id = `view_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const res = await this.dbService!.query<SavedViewRow>(
      `INSERT INTO user_table_views (id, tenant_id, user_id, module_key, kind, scope, name, state_json, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
       ON CONFLICT (tenant_id, user_id, module_key, kind, scope, name)
       DO UPDATE SET state_json = EXCLUDED.state_json, is_default = EXCLUDED.is_default, updated_at = NOW()
       RETURNING id, tenant_id, user_id, module_key, kind, scope, name, state_json, is_default, created_at, updated_at`,
      [
        id,
        input.tenantId,
        input.userId,
        input.moduleKey,
        input.kind,
        input.scope,
        input.name,
        JSON.stringify(cleanState),
        input.isDefault,
      ],
      input.tenantId,
    );
    return mapRow(res.rows[0]);
  }

  async updateView(
    tenantId: string,
    existing: SavedTableView,
    patch: { name?: string; scope?: SavedViewScope; state?: TableViewState; isDefault?: boolean },
  ): Promise<SavedTableView> {
    const nextScope = patch.scope ?? existing.scope;
    const nextName = patch.name?.trim() || existing.name;
    const nextState = patch.state ? sanitizeViewState(patch.state) : existing.state;
    const nextDefault = patch.isDefault ?? existing.isDefault;

    if (!this.hasDb()) {
      if (nextDefault) {
        for (const v of this.memoryStore.values()) {
          if (
            v.tenantId === tenantId &&
            v.userId === existing.userId &&
            v.moduleKey === existing.moduleKey &&
            v.kind === existing.kind &&
            v.scope === nextScope
          ) {
            v.isDefault = false;
          }
        }
      }
      const updated: SavedTableView = {
        ...existing,
        name: nextName,
        scope: nextScope,
        state: nextState,
        isDefault: nextDefault,
        updatedAt: new Date().toISOString(),
      };
      this.memoryStore.set(existing.id, updated);
      return updated;
    }

    if (nextDefault) {
      await this.dbService!.query(
        `UPDATE user_table_views
         SET is_default = FALSE, updated_at = NOW()
         WHERE tenant_id = $1 AND user_id = $2 AND module_key = $3 AND kind = $4 AND scope = $5 AND id <> $6`,
        [tenantId, existing.userId, existing.moduleKey, existing.kind, nextScope, existing.id],
        tenantId,
      );
    }

    const res = await this.dbService!.query<SavedViewRow>(
      `UPDATE user_table_views
       SET name = $3, scope = $4, state_json = $5::jsonb, is_default = $6, updated_at = NOW()
       WHERE tenant_id = $1 AND id = $2
       RETURNING id, tenant_id, user_id, module_key, kind, scope, name, state_json, is_default, created_at, updated_at`,
      [tenantId, existing.id, nextName, nextScope, JSON.stringify(nextState), nextDefault],
      tenantId,
    );
    return mapRow(res.rows[0]);
  }

  async deleteView(tenantId: string, id: string): Promise<void> {
    if (!this.hasDb()) {
      const existing = this.memoryStore.get(id);
      if (existing && existing.tenantId === tenantId) {
        this.memoryStore.delete(id);
      }
      return;
    }
    await this.dbService!.query(
      `DELETE FROM user_table_views WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
  }
}
