/**
 * @fileoverview User Notification Inbox Repository (PostgreSQL + In-Memory Fallback)
 * @module modules/notifications/repositories/notifications-inbox.repository
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  NotificationBulkAction,
  NotificationCenterItem,
  NotificationInboxQuery,
  NotificationInboxResponse,
  NotificationInboxSummary,
  NotificationLifecycleStatus,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { CreateStructuredNotificationInput } from '../notifications.types';
import {
  mapNotificationRow,
  normalizeCategory,
  normalizeChannel,
  normalizePriority,
} from '../services/notifications.mapper';

const PRIORITY_RANK = { critical: 4, high: 3, normal: 2, low: 1 } as const;

const EMPTY_SUMMARY: NotificationInboxSummary = {
  total: 0,
  unreadCount: 0,
  mentionsUnreadCount: 0,
  importantUnreadCount: 0,
  readCount: 0,
  archivedCount: 0,
};

@Injectable()
export class NotificationsInboxRepository {
  private readonly logger = new Logger(NotificationsInboxRepository.name);
  private readonly memoryItems = new Map<string, NotificationCenterItem>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  private hasDb(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  /** Verifies recipient exists and is active in DB before writing user_notifications. */
  async userExistsInTenant(tenantId: string, userId: string): Promise<boolean> {
    if (!this.hasDb()) return true;
    try {
      const res = await this.dbService!.query<{ id: string }>(
        `SELECT id FROM users WHERE tenant_id = $1 AND id = $2 AND status = 'active' LIMIT 1`,
        [tenantId, userId],
        tenantId,
      );
      return Boolean(res.rows[0]);
    } catch {
      return false;
    }
  }

  /**
   * Persists an in-app notification idempotently. Returns `null` if skipped due to
   * duplicate idempotencyKey or missing user FK in live database mode.
   */
  async insertNotification(
    input: CreateStructuredNotificationInput,
  ): Promise<NotificationCenterItem | null> {
    const id = `notif_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date().toISOString();
    const category = normalizeCategory(input.category || 'system');
    const priority = normalizePriority(input.priority || 'normal');
    const channel = normalizeChannel(input.channel || 'in_app');

    const item: NotificationCenterItem = {
      id,
      tenantId: input.tenantId,
      recipientId: input.recipientId,
      actorId: input.actorId,
      category,
      type: input.type || 'system.notice',
      title: input.title,
      body: input.body,
      priority,
      status: 'unread',
      isRead: false,
      channel,
      sourceModule: input.sourceModule || 'platform',
      branchId: input.branchId,
      departmentId: input.departmentId,
      entityType: input.entityType,
      entityId: input.entityId,
      entityReference: input.entityReference,
      actionMetadata: input.actionMetadata || {},
      metadata: input.metadata || {},
      createdAt: now,
      expiresAt: input.expiresAt ? input.expiresAt.toISOString() : undefined,
    };

    if (!this.hasDb()) {
      if (input.idempotencyKey) {
        for (const existing of this.memoryItems.values()) {
          if (
            existing.tenantId === input.tenantId &&
            existing.recipientId === input.recipientId &&
            existing.metadata?.idempotencyKey === input.idempotencyKey
          ) {
            return null;
          }
        }
        item.metadata = { ...item.metadata, idempotencyKey: input.idempotencyKey };
      }
      this.memoryItems.set(id, item);
      return item;
    }

    const exists = await this.userExistsInTenant(input.tenantId, input.recipientId);
    if (!exists) {
      this.logger.debug(
        `[InboxRepo] Skipped user_notifications insert for unknown/inactive recipient '${input.recipientId}'`,
      );
      return null;
    }

    try {
      const res = await this.dbService!.query<Record<string, unknown>>(
        `INSERT INTO user_notifications (
           id, recipient_id, actor_id, channel, category, notification_type,
           title, body, priority, status, is_read, read_at, source_module,
           branch_id, department_id, entity_type, entity_id, entity_reference,
           action_metadata, data, idempotency_key, tenant_id, expires_at,
           created_at, updated_at
         ) VALUES (
           $1, $2, $3, $4, $5, $6,
           $7, $8, $9, 'unread', false, NULL, $10,
           $11, $12, $13, $14, $15,
           $16, $17, $18, $19, $20,
           NOW(), NOW()
         )
         ON CONFLICT (tenant_id, recipient_id, idempotency_key)
           WHERE idempotency_key IS NOT NULL
         DO NOTHING
         RETURNING *`,
        [
          id,
          input.recipientId,
          input.actorId || null,
          channel,
          category,
          item.type,
          item.title,
          item.body,
          priority,
          item.sourceModule,
          input.branchId || null,
          input.departmentId || null,
          input.entityType || null,
          input.entityId || null,
          input.entityReference || null,
          JSON.stringify(item.actionMetadata),
          JSON.stringify(item.metadata),
          input.idempotencyKey || null,
          input.tenantId,
          input.expiresAt || null,
        ],
        input.tenantId,
      );
      if (!res.rows[0]) return null;
      return (await this.findById(input.tenantId, input.recipientId, String(res.rows[0].id))) || mapNotificationRow(res.rows[0]);
    } catch (err) {
      this.logger.warn(`[InboxRepo] DB insert error: ${(err as Error).message}`);
      return null;
    }
  }

  async findById(tenantId: string, recipientId: string, id: string): Promise<NotificationCenterItem | null> {
    if (!this.hasDb()) {
      const mem = this.memoryItems.get(id);
      return mem && mem.tenantId === tenantId && mem.recipientId === recipientId ? mem : null;
    }
    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT un.*, u.first_name AS actor_first_name, u.last_name AS actor_last_name, u.email AS actor_email
       FROM user_notifications un
       LEFT JOIN users u ON u.tenant_id = un.tenant_id AND u.id = un.actor_id
       WHERE un.tenant_id = $1 AND un.recipient_id = $2 AND un.id = $3
       LIMIT 1`,
      [tenantId, recipientId, id],
      tenantId,
    );
    return res.rows[0] ? mapNotificationRow(res.rows[0]) : null;
  }

  async getInboxSummary(tenantId: string, recipientId: string): Promise<NotificationInboxSummary> {
    if (!this.hasDb()) {
      const own = Array.from(this.memoryItems.values()).filter(
        (n) => n.tenantId === tenantId && n.recipientId === recipientId && n.status !== 'dismissed',
      );
      return {
        total: own.filter((n) => n.status !== 'archived').length,
        unreadCount: own.filter((n) => n.status === 'unread').length,
        mentionsUnreadCount: own.filter((n) => n.status === 'unread' && (n.category === 'communication' || n.actionMetadata?.isMention)).length,
        importantUnreadCount: own.filter((n) => n.status === 'unread' && (n.priority === 'critical' || n.priority === 'high')).length,
        readCount: own.filter((n) => n.status === 'read').length,
        archivedCount: own.filter((n) => n.status === 'archived').length,
      };
    }

    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT
         COUNT(*) FILTER (WHERE status IN ('unread', 'read'))::int AS total,
         COUNT(*) FILTER (WHERE status = 'unread')::int AS unread_count,
         COUNT(*) FILTER (WHERE status = 'unread' AND (category = 'communication' OR COALESCE((action_metadata->>'isMention')::boolean, false) = true))::int AS mentions_unread_count,
         COUNT(*) FILTER (WHERE status = 'unread' AND priority IN ('critical', 'high'))::int AS important_unread_count,
         COUNT(*) FILTER (WHERE status = 'read')::int AS read_count,
         COUNT(*) FILTER (WHERE status = 'archived')::int AS archived_count
       FROM user_notifications
       WHERE tenant_id = $1 AND recipient_id = $2 AND status <> 'dismissed'`,
      [tenantId, recipientId],
      tenantId,
    );
    const r = res.rows[0];
    if (!r) return EMPTY_SUMMARY;
    return {
      total: Number(r.total || 0),
      unreadCount: Number(r.unread_count || 0),
      mentionsUnreadCount: Number(r.mentions_unread_count || 0),
      importantUnreadCount: Number(r.important_unread_count || 0),
      readCount: Number(r.read_count || 0),
      archivedCount: Number(r.archived_count || 0),
    };
  }

  async queryInbox(
    tenantId: string,
    recipientId: string,
    query: NotificationInboxQuery,
  ): Promise<NotificationInboxResponse> {
    const page = Math.max(1, Number(query.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize || 25)));
    const summary = await this.getInboxSummary(tenantId, recipientId);

    if (!this.hasDb()) {
      let items = Array.from(this.memoryItems.values()).filter(
        (n) => n.tenantId === tenantId && n.recipientId === recipientId && n.status !== 'dismissed',
      );
      items = this.applyMemoryFilters(items, query);
      const total = items.length;
      const start = (page - 1) * pageSize;
      const paged = items.slice(start, start + pageSize);
      return { items: paged, total, page, pageSize, hasMore: start + paged.length < total, summary };
    }

    const { whereSql, params } = this.buildWhereClause(tenantId, recipientId, query);
    const orderSql = this.buildOrderClause(query.sortBy);
    const countRes = await this.dbService!.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total FROM user_notifications un WHERE ${whereSql}`,
      params,
      tenantId,
    );
    const total = Number(countRes.rows[0]?.total || 0);
    const offset = (page - 1) * pageSize;
    const rowsRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT un.*, u.first_name AS actor_first_name, u.last_name AS actor_last_name, u.email AS actor_email
       FROM user_notifications un
       LEFT JOIN users u ON u.tenant_id = un.tenant_id AND u.id = un.actor_id
       WHERE ${whereSql}
       ORDER BY ${orderSql}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, pageSize, offset],
      tenantId,
    );
    const items = rowsRes.rows.map(mapNotificationRow);
    return { items, total, page, pageSize, hasMore: offset + items.length < total, summary };
  }

  async updateStatus(
    tenantId: string,
    recipientId: string,
    id: string,
    nextStatus: NotificationLifecycleStatus,
  ): Promise<NotificationCenterItem | null> {
    if (!this.hasDb()) {
      const item = this.memoryItems.get(id);
      if (!item || item.tenantId !== tenantId || item.recipientId !== recipientId) return null;
      const now = new Date().toISOString();
      item.status = nextStatus;
      item.isRead = nextStatus === 'read' || (nextStatus === 'archived' && item.isRead);
      if (nextStatus === 'read') item.readAt = item.readAt || now;
      if (nextStatus === 'unread') item.readAt = undefined;
      if (nextStatus === 'archived') item.archivedAt = now;
      if (nextStatus === 'dismissed') item.dismissedAt = now;
      this.memoryItems.set(id, item);
      return item;
    }

    const res = await this.dbService!.query<Record<string, unknown>>(
      `UPDATE user_notifications
       SET status = $4::varchar,
           is_read = CASE WHEN $4::varchar = 'read' THEN true WHEN $4::varchar = 'unread' THEN false ELSE is_read END,
           read_at = CASE WHEN $4::varchar = 'read' THEN COALESCE(read_at, NOW()) WHEN $4::varchar = 'unread' THEN NULL ELSE read_at END,
           archived_at = CASE WHEN $4::varchar = 'archived' THEN NOW() ELSE archived_at END,
           dismissed_at = CASE WHEN $4::varchar = 'dismissed' THEN NOW() ELSE dismissed_at END,
           updated_at = NOW()
       WHERE tenant_id = $1 AND recipient_id = $2 AND id = $3
       RETURNING id`,
      [tenantId, recipientId, id, nextStatus],
      tenantId,
    );
    return res.rows[0] ? this.findById(tenantId, recipientId, String(res.rows[0].id)) : null;
  }

  async bulkUpdateStatus(
    tenantId: string,
    recipientId: string,
    ids: string[],
    action: NotificationBulkAction,
  ): Promise<{ updatedIds: string[]; updatedCount: number }> {
    const nextStatus: NotificationLifecycleStatus =
      action === 'mark_read' ? 'read' : action === 'mark_unread' ? 'unread' : action === 'archive' ? 'archived' : 'dismissed';

    if (!this.hasDb()) {
      const updatedIds: string[] = [];
      for (const id of ids) {
        const updated = await this.updateStatus(tenantId, recipientId, id, nextStatus);
        if (updated) updatedIds.push(id);
      }
      return { updatedIds, updatedCount: updatedIds.length };
    }

    const res = await this.dbService!.query<{ id: string }>(
      `UPDATE user_notifications
       SET status = $4::varchar,
           is_read = CASE WHEN $4::varchar = 'read' THEN true WHEN $4::varchar = 'unread' THEN false ELSE is_read END,
           read_at = CASE WHEN $4::varchar = 'read' THEN COALESCE(read_at, NOW()) WHEN $4::varchar = 'unread' THEN NULL ELSE read_at END,
           archived_at = CASE WHEN $4::varchar = 'archived' THEN NOW() ELSE archived_at END,
           dismissed_at = CASE WHEN $4::varchar = 'dismissed' THEN NOW() ELSE dismissed_at END,
           updated_at = NOW()
       WHERE tenant_id = $1 AND recipient_id = $2 AND id = ANY($3::varchar[])
       RETURNING id`,
      [tenantId, recipientId, ids, nextStatus],
      tenantId,
    );
    const updatedIds = res.rows.map((r) => String(r.id));
    return { updatedIds, updatedCount: updatedIds.length };
  }

  async markAllAsRead(tenantId: string, recipientId: string): Promise<number> {
    if (!this.hasDb()) {
      let count = 0;
      const now = new Date().toISOString();
      for (const item of this.memoryItems.values()) {
        if (item.tenantId === tenantId && item.recipientId === recipientId && item.status === 'unread') {
          item.status = 'read';
          item.isRead = true;
          item.readAt = now;
          count++;
        }
      }
      return count;
    }

    const res = await this.dbService!.query(
      `UPDATE user_notifications
       SET status = 'read', is_read = true, read_at = NOW(), updated_at = NOW()
       WHERE tenant_id = $1 AND recipient_id = $2 AND status = 'unread'`,
      [tenantId, recipientId],
      tenantId,
    );
    return res.rowCount ?? 0;
  }

  async purgeByRetention(
    tenantId: string,
    policy: { readRetentionDays: number; archivedRetentionDays: number; dismissedRetentionDays: number },
  ): Promise<number> {
    if (!this.hasDb()) return 0;
    const res = await this.dbService!.query(
      `DELETE FROM user_notifications
       WHERE tenant_id = $1
         AND (
           (expires_at IS NOT NULL AND expires_at < NOW())
           OR (status = 'read' AND created_at < NOW() - make_interval(days => $2))
           OR (status = 'archived' AND COALESCE(archived_at, created_at) < NOW() - make_interval(days => $3))
           OR (status = 'dismissed' AND COALESCE(dismissed_at, created_at) < NOW() - make_interval(days => $4))
         )`,
      [tenantId, policy.readRetentionDays, policy.archivedRetentionDays, policy.dismissedRetentionDays],
      tenantId,
    );
    return res.rowCount ?? 0;
  }

  private buildWhereClause(tenantId: string, recipientId: string, q: NotificationInboxQuery) {
    const clauses: string[] = ['un.tenant_id = $1', 'un.recipient_id = $2'];
    const params: unknown[] = [tenantId, recipientId];
    const push = (val: unknown) => {
      params.push(val);
      return `$${params.length}`;
    };

    if (q.tab === 'archived' || q.status === 'archived') {
      clauses.push(`un.status = 'archived'`);
    } else if (q.status && q.status !== 'all') {
      clauses.push(`un.status = ${push(q.status)}`);
    } else if (q.tab === 'unread') {
      clauses.push(`un.status = 'unread'`);
    } else if (q.tab === 'read') {
      clauses.push(`un.status = 'read'`);
    } else if (q.tab === 'mentions') {
      clauses.push(`un.status IN ('unread', 'read') AND (un.category = 'communication' OR COALESCE((un.action_metadata->>'isMention')::boolean, false) = true)`);
    } else if (q.tab === 'important') {
      clauses.push(`un.status IN ('unread', 'read') AND un.priority IN ('critical', 'high')`);
    } else {
      clauses.push(`un.status IN ('unread', 'read')`);
    }

    if (q.category && q.category !== 'all') clauses.push(`un.category = ${push(q.category)}`);
    if (q.priority && q.priority !== 'all') clauses.push(`un.priority = ${push(q.priority)}`);
    if (q.sourceModule) clauses.push(`LOWER(un.source_module) = LOWER(${push(q.sourceModule)})`);
    if (q.dateRange === 'today') clauses.push(`un.created_at >= CURRENT_DATE`);
    else if (q.dateRange === '7d') clauses.push(`un.created_at >= NOW() - INTERVAL '7 days'`);
    else if (q.dateRange === '30d') clauses.push(`un.created_at >= NOW() - INTERVAL '30 days'`);
    if (q.from) clauses.push(`un.created_at >= ${push(q.from)}::timestamptz`);
    if (q.to) clauses.push(`un.created_at <= ${push(q.to)}::timestamptz`);

    if (q.search?.trim()) {
      const like = `%${q.search.trim()}%`;
      const idx = push(like);
      clauses.push(
        `(un.title ILIKE ${idx} OR un.body ILIKE ${idx} OR un.source_module ILIKE ${idx} OR COALESCE(un.entity_reference, '') ILIKE ${idx} OR COALESCE(un.entity_id, '') ILIKE ${idx})`,
      );
    }

    return { whereSql: clauses.join(' AND '), params };
  }

  private buildOrderClause(sortBy?: NotificationInboxQuery['sortBy']): string {
    switch (sortBy) {
      case 'oldest':
        return 'un.created_at ASC';
      case 'priority':
        return `CASE un.priority WHEN 'critical' THEN 4 WHEN 'high' THEN 3 WHEN 'normal' THEN 2 ELSE 1 END DESC, un.created_at DESC`;
      case 'unread_first':
        return `CASE WHEN un.status = 'unread' THEN 0 ELSE 1 END ASC, un.created_at DESC`;
      default:
        return 'un.created_at DESC';
    }
  }

  private applyMemoryFilters(items: NotificationCenterItem[], q: NotificationInboxQuery): NotificationCenterItem[] {
    const search = q.search?.trim().toLowerCase();
    const filtered = items.filter((n) => {
      if (q.tab === 'archived' || q.status === 'archived') {
        if (n.status !== 'archived') return false;
      } else if (q.status && q.status !== 'all') {
        if (n.status !== q.status) return false;
      } else {
        if (n.status === 'archived' || n.status === 'dismissed') return false;
        if (q.tab === 'unread' && n.status !== 'unread') return false;
        if (q.tab === 'read' && n.status !== 'read') return false;
        if (q.tab === 'mentions' && n.category !== 'communication' && !n.actionMetadata?.isMention) return false;
        if (q.tab === 'important' && n.priority !== 'critical' && n.priority !== 'high') return false;
      }
      if (q.category && q.category !== 'all' && n.category !== q.category) return false;
      if (q.priority && q.priority !== 'all' && n.priority !== q.priority) return false;
      if (q.sourceModule && n.sourceModule.toLowerCase() !== q.sourceModule.toLowerCase()) return false;
      if (search) {
        const hay = `${n.title} ${n.body} ${n.sourceModule} ${n.entityReference || ''} ${n.entityId || ''}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (q.sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (q.sortBy === 'priority') {
        const diff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        return diff !== 0 ? diff : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (q.sortBy === 'unread_first' && a.status !== b.status) {
        return a.status === 'unread' ? -1 : 1;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }
}
