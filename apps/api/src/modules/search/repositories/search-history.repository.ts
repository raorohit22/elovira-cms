/**
 * @fileoverview Per-User Search History & Recently Viewed Records Repository
 * @module modules/search/repositories/search-history.repository
 */

import * as crypto from 'crypto';
import { Injectable } from '@nestjs/common';
import type {
  RecentSearchContextResponse,
  RecentSearchEntry,
  RecentViewedRecord,
  RecordSearchVisitPayload,
  SaveRecentSearchPayload,
} from '@elovira/contracts';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { hasAnyPermission } from '../../../common/utils/permission-matcher';
import { DatabaseService } from '../../../infrastructure/database/database.service';

@Injectable()
export class SearchHistoryRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async getRecentContext(user: AuthenticatedUser): Promise<RecentSearchContextResponse> {
    if (!this.dbService.getPool?.()) {
      return { recentSearches: [], recentlyViewed: [] };
    }

    const tenantId = user.tenantId || 'system';
    const userId = user.id;

    const [searchesRes, recordsRes] = await Promise.all([
      this.dbService.query<Record<string, unknown>>(
        `SELECT id, query_text, category, filters_json, result_count, searched_at
         FROM user_search_history
         WHERE tenant_id = $1 AND user_id = $2
         ORDER BY searched_at DESC
         LIMIT 12`,
        [tenantId, userId],
        tenantId,
      ),
      this.dbService.query<Record<string, unknown>>(
        `SELECT id, entity_type, entity_id, category, title, subtitle, code, status, href, required_permissions, viewed_at
         FROM user_recent_records
         WHERE tenant_id = $1 AND user_id = $2
         ORDER BY viewed_at DESC
         LIMIT 15`,
        [tenantId, userId],
        tenantId,
      ),
    ]);

    const userPerms = new Set(user.permissions || []);
    const deniedPerms = new Set(user.deniedPermissions || []);

    const recentSearches: RecentSearchEntry[] = searchesRes.rows.map((r) => ({
      id: String(r.id),
      queryText: String(r.query_text),
      category: (String(r.category || 'all') as RecentSearchEntry['category']),
      filters: (r.filters_json && typeof r.filters_json === 'object' ? r.filters_json : {}) as Record<string, string>,
      resultCount: Number(r.result_count || 0),
      searchedAt: new Date(String(r.searched_at)).toISOString(),
    }));

    // Re-check live user permissions so revoked privileges immediately hide historical entries
    const recentlyViewed: RecentViewedRecord[] = recordsRes.rows
      .filter((r) => {
        const reqPerms = Array.isArray(r.required_permissions)
          ? r.required_permissions.map(String)
          : [];
        if (reqPerms.length === 0) return true;
        if (user.isSuperAdmin || userPerms.has('*')) {
          return !reqPerms.some((p) => deniedPerms.has(p));
        }
        return hasAnyPermission(userPerms, reqPerms, deniedPerms);
      })
      .slice(0, 10)
      .map((r) => ({
        id: String(r.id),
        entityType: String(r.entity_type) as RecentViewedRecord['entityType'],
        entityId: String(r.entity_id),
        category: String(r.category) as RecentViewedRecord['category'],
        title: String(r.title),
        subtitle: r.subtitle ? String(r.subtitle) : undefined,
        code: r.code ? String(r.code) : undefined,
        status: r.status ? String(r.status) : undefined,
        href: String(r.href),
        viewedAt: new Date(String(r.viewed_at)).toISOString(),
      }));

    return { recentSearches, recentlyViewed };
  }

  async saveSearchHistory(
    tenantId: string,
    userId: string,
    payload: SaveRecentSearchPayload,
  ): Promise<void> {
    if (!this.dbService.getPool?.()) return;
    const cleaned = payload.queryText.trim();
    if (!cleaned || cleaned.length < 2) return;

    const id = `sh_${crypto.randomBytes(8).toString('hex')}`;
    const normalized = cleaned.toLowerCase();
    const category = payload.category || 'all';

    await this.dbService.query(
      `INSERT INTO user_search_history (
         id, tenant_id, user_id, query_text, normalized_query, category, filters_json, result_count, searched_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, NOW())
       ON CONFLICT (tenant_id, user_id, normalized_query, category) DO UPDATE
       SET query_text = EXCLUDED.query_text,
           filters_json = EXCLUDED.filters_json,
           result_count = EXCLUDED.result_count,
           searched_at = NOW()`,
      [
        id,
        tenantId,
        userId,
        cleaned,
        normalized,
        category,
        JSON.stringify(payload.filters || {}),
        payload.resultCount ?? 0,
      ],
      tenantId,
    );

    await this.dbService.query(
      `DELETE FROM user_search_history
       WHERE tenant_id = $1 AND user_id = $2
         AND id NOT IN (
           SELECT id FROM user_search_history
           WHERE tenant_id = $1 AND user_id = $2
           ORDER BY searched_at DESC
           LIMIT 20
         )`,
      [tenantId, userId],
      tenantId,
    );
  }

  async clearSearchHistory(tenantId: string, userId: string): Promise<void> {
    if (!this.dbService.getPool?.()) return;
    await this.dbService.query(
      `DELETE FROM user_search_history WHERE tenant_id = $1 AND user_id = $2`,
      [tenantId, userId],
      tenantId,
    );
  }

  async recordEntityVisit(
    tenantId: string,
    userId: string,
    payload: RecordSearchVisitPayload,
  ): Promise<void> {
    if (!this.dbService.getPool?.()) return;
    const id = `rv_${crypto.randomBytes(8).toString('hex')}`;

    await this.dbService.query(
      `INSERT INTO user_recent_records (
         id, tenant_id, user_id, entity_type, entity_id, category, title, subtitle, code, status, href, required_permissions, viewed_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::text[], NOW())
       ON CONFLICT (tenant_id, user_id, entity_type, entity_id) DO UPDATE
       SET title = EXCLUDED.title,
           subtitle = EXCLUDED.subtitle,
           code = EXCLUDED.code,
           status = EXCLUDED.status,
           href = EXCLUDED.href,
           required_permissions = EXCLUDED.required_permissions,
           viewed_at = NOW()`,
      [
        id,
        tenantId,
        userId,
        payload.entityType,
        payload.entityId,
        payload.category,
        payload.title.slice(0, 255),
        payload.subtitle?.slice(0, 255) || null,
        payload.code?.slice(0, 96) || null,
        payload.status?.slice(0, 64) || null,
        payload.href.slice(0, 512),
        payload.requiredPermissions || [],
      ],
      tenantId,
    );

    await this.dbService.query(
      `DELETE FROM user_recent_records
       WHERE tenant_id = $1 AND user_id = $2
         AND id NOT IN (
           SELECT id FROM user_recent_records
           WHERE tenant_id = $1 AND user_id = $2
           ORDER BY viewed_at DESC
           LIMIT 15
         )`,
      [tenantId, userId],
      tenantId,
    );
  }
}
