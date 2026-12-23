/**
 * @fileoverview Notification Preferences, Event Rules & Delivery Logs Repository
 * @module modules/notifications/repositories/notification-governance.repository
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  NotificationCategory,
  NotificationDeliveryChannel,
  NotificationDeliveryLogRecord,
  NotificationDeliveryStatus,
  NotificationDigestFrequency,
  NotificationEventRuleRecord,
  NotificationPriority,
  NotificationTargetStrategy,
  UpdateNotificationEventRuleRequest,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import {
  DEFAULT_NOTIFICATION_RULES,
  NOTIFICATION_CATEGORY_DEFINITIONS,
} from '../constants/notification-rules.catalog';
import { normalizeCategory, normalizePriority, parseJsonObject } from '../services/notifications.mapper';

export interface StoredPreferenceRow {
  id: string;
  tenantId: string;
  userId: string;
  category: string;
  notificationType: string;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  frequency: NotificationDigestFrequency;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  timezone: string;
  bypassDndCritical: boolean;
  updatedAt: string;
}

@Injectable()
export class NotificationGovernanceRepository {
  private readonly logger = new Logger(NotificationGovernanceRepository.name);
  private readonly memoryPrefs = new Map<string, StoredPreferenceRow>();
  private readonly memoryRules = new Map<string, NotificationEventRuleRecord>();
  private readonly memoryLogs = new Map<string, NotificationDeliveryLogRecord>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  private hasDb(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  // ==========================================
  // USER PREFERENCES
  // ==========================================

  async listUserPreferences(tenantId: string, userId: string): Promise<StoredPreferenceRow[]> {
    if (!this.hasDb()) {
      return Array.from(this.memoryPrefs.values()).filter(
        (p) => p.tenantId === tenantId && p.userId === userId,
      );
    }

    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT * FROM notification_preferences WHERE tenant_id = $1 AND user_id = $2`,
      [tenantId, userId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      tenantId: String(r.tenant_id),
      userId: String(r.user_id),
      category: String(r.category),
      notificationType: String(r.notification_type),
      inAppEnabled: Boolean(r.in_app_enabled),
      emailEnabled: Boolean(r.email_enabled),
      smsEnabled: Boolean(r.sms_enabled),
      whatsappEnabled: Boolean(r.whatsapp_enabled),
      frequency: String(r.frequency) as NotificationDigestFrequency,
      quietHoursEnabled: Boolean(r.quiet_hours_enabled),
      quietHoursStart: String(r.quiet_hours_start || '22:00'),
      quietHoursEnd: String(r.quiet_hours_end || '07:00'),
      timezone: String(r.timezone || 'UTC'),
      bypassDndCritical: Boolean(r.bypass_dnd_critical),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    }));
  }

  async upsertUserPreference(
    tenantId: string,
    userId: string,
    row: Omit<StoredPreferenceRow, 'id' | 'tenantId' | 'userId' | 'updatedAt'>,
  ): Promise<void> {
    const id = `npref_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date().toISOString();
    const memKey = `${tenantId}:${userId}:${row.category}:${row.notificationType}`;

    if (!this.hasDb()) {
      this.memoryPrefs.set(memKey, { id, tenantId, userId, ...row, updatedAt: now });
      return;
    }

    await this.dbService!.query(
      `INSERT INTO notification_preferences (
         id, tenant_id, user_id, category, notification_type,
         in_app_enabled, email_enabled, sms_enabled, whatsapp_enabled,
         frequency, quiet_hours_enabled, quiet_hours_start, quiet_hours_end,
         timezone, bypass_dnd_critical, created_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NOW(),NOW())
       ON CONFLICT (tenant_id, user_id, category, notification_type) DO UPDATE
       SET in_app_enabled = EXCLUDED.in_app_enabled,
           email_enabled = EXCLUDED.email_enabled,
           sms_enabled = EXCLUDED.sms_enabled,
           whatsapp_enabled = EXCLUDED.whatsapp_enabled,
           frequency = EXCLUDED.frequency,
           quiet_hours_enabled = EXCLUDED.quiet_hours_enabled,
           quiet_hours_start = EXCLUDED.quiet_hours_start,
           quiet_hours_end = EXCLUDED.quiet_hours_end,
           timezone = EXCLUDED.timezone,
           bypass_dnd_critical = EXCLUDED.bypass_dnd_critical,
           updated_at = NOW()`,
      [
        id,
        tenantId,
        userId,
        row.category,
        row.notificationType,
        row.inAppEnabled,
        row.emailEnabled,
        row.smsEnabled,
        row.whatsappEnabled,
        row.frequency,
        row.quietHoursEnabled,
        row.quietHoursStart,
        row.quietHoursEnd,
        row.timezone,
        row.bypassDndCritical,
      ],
      tenantId,
    );
  }

  getCategoryDefaults(category: NotificationCategory) {
    return NOTIFICATION_CATEGORY_DEFINITIONS.find((d) => d.category === category);
  }

  // ==========================================
  // ADMIN EVENT RULES
  // ==========================================

  async ensureDefaultRules(tenantId: string): Promise<void> {
    if (!this.hasDb()) {
      for (const spec of DEFAULT_NOTIFICATION_RULES) {
        const key = `${tenantId}:${spec.eventKey}`;
        if (!this.memoryRules.has(key)) {
          this.memoryRules.set(key, {
            id: `nrule_${crypto.createHash('md5').update(key).digest('hex').slice(0, 12)}`,
            tenantId,
            eventKey: spec.eventKey,
            category: spec.category,
            title: spec.title,
            description: spec.description,
            defaultPriority: spec.defaultPriority,
            targetStrategy: spec.targetStrategy,
            targetRoles: [...spec.targetRoles],
            channels: [...spec.channels],
            isEnabled: true,
            cooldownSeconds: spec.cooldownSeconds,
            retentionDays: spec.retentionDays,
            bypassDnd: spec.bypassDnd,
            updatedAt: new Date().toISOString(),
          });
        }
      }
      return;
    }

    try {
      for (const spec of DEFAULT_NOTIFICATION_RULES) {
        const ruleId = `nrule_${crypto.createHash('md5').update(`${tenantId}:${spec.eventKey}`).digest('hex').slice(0, 16)}`;
        await this.dbService!.query(
          `INSERT INTO notification_rules (
             id, tenant_id, event_key, category, title, description,
             default_priority, target_strategy, target_roles, channels,
             is_enabled, cooldown_seconds, retention_days, bypass_dnd,
             created_at, updated_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,$11,$12,$13,NOW(),NOW())
           ON CONFLICT (tenant_id, event_key) DO NOTHING`,
          [
            ruleId,
            tenantId,
            spec.eventKey,
            spec.category,
            spec.title,
            spec.description,
            spec.defaultPriority,
            spec.targetStrategy,
            spec.targetRoles,
            spec.channels,
            spec.cooldownSeconds,
            spec.retentionDays,
            spec.bypassDnd,
          ],
          tenantId,
        );
      }
    } catch (err) {
      this.logger.warn(`[GovRepo] Default rule sync warning: ${(err as Error).message}`);
    }
  }

  async listRules(tenantId: string): Promise<NotificationEventRuleRecord[]> {
    await this.ensureDefaultRules(tenantId);
    if (!this.hasDb()) {
      return Array.from(this.memoryRules.values())
        .filter((r) => r.tenantId === tenantId)
        .sort((a, b) => a.category.localeCompare(b.category) || a.eventKey.localeCompare(b.eventKey));
    }

    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT * FROM notification_rules WHERE tenant_id = $1 ORDER BY category ASC, event_key ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => this.mapRuleRow(r));
  }

  async getRule(tenantId: string, eventKey: string): Promise<NotificationEventRuleRecord | null> {
    await this.ensureDefaultRules(tenantId);
    if (!this.hasDb()) return this.memoryRules.get(`${tenantId}:${eventKey}`) || null;

    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT * FROM notification_rules WHERE tenant_id = $1 AND event_key = $2 LIMIT 1`,
      [tenantId, eventKey],
      tenantId,
    );
    return res.rows[0] ? this.mapRuleRow(res.rows[0]) : null;
  }

  async updateRule(
    tenantId: string,
    eventKey: string,
    patch: UpdateNotificationEventRuleRequest,
  ): Promise<NotificationEventRuleRecord | null> {
    const existing = await this.getRule(tenantId, eventKey);
    if (!existing) return null;

    if (!this.hasDb()) {
      const updated: NotificationEventRuleRecord = {
        ...existing,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      this.memoryRules.set(`${tenantId}:${eventKey}`, updated);
      return updated;
    }

    const res = await this.dbService!.query<Record<string, unknown>>(
      `UPDATE notification_rules
       SET is_enabled = COALESCE($3, is_enabled),
           default_priority = COALESCE($4, default_priority),
           target_roles = COALESCE($5, target_roles),
           channels = COALESCE($6, channels),
           cooldown_seconds = COALESCE($7, cooldown_seconds),
           retention_days = COALESCE($8, retention_days),
           bypass_dnd = COALESCE($9, bypass_dnd),
           updated_at = NOW()
       WHERE tenant_id = $1 AND event_key = $2
       RETURNING *`,
      [
        tenantId,
        eventKey,
        typeof patch.isEnabled === 'boolean' ? patch.isEnabled : null,
        patch.defaultPriority ?? null,
        patch.targetRoles ?? null,
        patch.channels ?? null,
        typeof patch.cooldownSeconds === 'number' ? patch.cooldownSeconds : null,
        typeof patch.retentionDays === 'number' ? patch.retentionDays : null,
        typeof patch.bypassDnd === 'boolean' ? patch.bypassDnd : null,
      ],
      tenantId,
    );
    return res.rows[0] ? this.mapRuleRow(res.rows[0]) : null;
  }

  // ==========================================
  // DELIVERY LOGS
  // ==========================================

  async recordDeliveryLog(
    tenantId: string,
    entry: Omit<NotificationDeliveryLogRecord, 'id' | 'tenantId' | 'createdAt'>,
  ): Promise<NotificationDeliveryLogRecord> {
    const id = `dlog_${crypto.randomBytes(8).toString('hex')}`;
    const record: NotificationDeliveryLogRecord = {
      id,
      tenantId,
      ...entry,
      createdAt: new Date().toISOString(),
    };
    if (!this.hasDb()) {
      this.memoryLogs.set(id, record);
      return record;
    }

    await this.dbService!.query(
      `INSERT INTO notification_delivery_logs (
         id, tenant_id, dispatch_id, notification_id, recipient_user_id, branch_id,
         channel, provider, recipient, subject, status, attempts,
         provider_message_id, error_message, failed_at, next_retry_at, metadata_json, created_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,NOW())`,
      [
        id,
        tenantId,
        entry.dispatchId,
        entry.notificationId || null,
        entry.recipientUserId || null,
        entry.branchId || null,
        entry.channel,
        entry.provider,
        entry.recipient,
        entry.subject || null,
        entry.status,
        entry.attempts || 1,
        entry.providerMessageId || null,
        entry.errorMessage || null,
        entry.failedAt || null,
        entry.nextRetryAt || null,
        JSON.stringify(entry.metadata || {}),
      ],
      tenantId,
    );
    return record;
  }

  async listDeliveryLogs(
    tenantId: string,
    filters: { status?: NotificationDeliveryStatus | 'all'; channel?: string; limit?: number } = {},
  ): Promise<NotificationDeliveryLogRecord[]> {
    const limit = Math.min(200, Math.max(1, Number(filters.limit || 50)));
    if (!this.hasDb()) {
      return Array.from(this.memoryLogs.values())
        .filter((l) => {
          if (l.tenantId !== tenantId) return false;
          if (filters.status && filters.status !== 'all' && l.status !== filters.status) return false;
          if (filters.channel && l.channel.toLowerCase() !== filters.channel.toLowerCase()) return false;
          return true;
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit);
    }

    const clauses = ['tenant_id = $1'];
    const params: unknown[] = [tenantId];
    if (filters.status && filters.status !== 'all') {
      params.push(filters.status);
      clauses.push(`status = $${params.length}`);
    }
    if (filters.channel) {
      params.push(filters.channel.toUpperCase());
      clauses.push(`UPPER(channel) = $${params.length}`);
    }
    params.push(limit);

    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT id, tenant_id, dispatch_id, notification_id, recipient_user_id, branch_id,
              channel, provider, recipient, subject, status, attempts,
              provider_message_id, error_message, failed_at, next_retry_at, metadata_json, created_at
       FROM notification_delivery_logs
       WHERE ${clauses.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT $${params.length}`,
      params,
      tenantId,
    );
    return res.rows.map((r) => this.mapLogRow(r));
  }

  async findDeliveryLogById(tenantId: string, logId: string): Promise<NotificationDeliveryLogRecord | null> {
    if (!this.hasDb()) return this.memoryLogs.get(logId) || null;
    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT * FROM notification_delivery_logs WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, logId],
      tenantId,
    );
    return res.rows[0] ? this.mapLogRow(res.rows[0]) : null;
  }

  async updateDeliveryLogStatus(
    tenantId: string,
    logId: string,
    patch: { status: NotificationDeliveryStatus; attempts: number; providerMessageId?: string; errorMessage?: string },
  ): Promise<void> {
    if (!this.hasDb()) {
      const existing = this.memoryLogs.get(logId);
      if (existing && existing.tenantId === tenantId) {
        this.memoryLogs.set(logId, {
          ...existing,
          status: patch.status,
          attempts: patch.attempts,
          providerMessageId: patch.providerMessageId,
          errorMessage: patch.errorMessage,
          failedAt: patch.status === 'FAILED' ? new Date().toISOString() : undefined,
        });
      }
      return;
    }

    await this.dbService!.query(
      `UPDATE notification_delivery_logs
       SET status = $3,
           attempts = $4,
           provider_message_id = COALESCE($5, provider_message_id),
           error_message = $6,
           failed_at = CASE WHEN $3 = 'FAILED' THEN NOW() ELSE NULL END
       WHERE tenant_id = $1 AND id = $2`,
      [tenantId, logId, patch.status, patch.attempts, patch.providerMessageId || null, patch.errorMessage || null],
      tenantId,
    );
  }

  private mapRuleRow(r: Record<string, unknown>): NotificationEventRuleRecord {
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      eventKey: String(r.event_key),
      category: normalizeCategory(r.category),
      title: String(r.title),
      description: r.description ? String(r.description) : undefined,
      defaultPriority: normalizePriority(r.default_priority) as NotificationPriority,
      targetStrategy: String(r.target_strategy) as NotificationTargetStrategy,
      targetRoles: Array.isArray(r.target_roles) ? (r.target_roles as string[]) : [],
      channels: Array.isArray(r.channels) ? (r.channels as NotificationDeliveryChannel[]) : ['in_app'],
      isEnabled: Boolean(r.is_enabled),
      cooldownSeconds: Number(r.cooldown_seconds || 0),
      retentionDays: Number(r.retention_days || 90),
      bypassDnd: Boolean(r.bypass_dnd),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    };
  }

  private mapLogRow(r: Record<string, unknown>): NotificationDeliveryLogRecord {
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      dispatchId: String(r.dispatch_id),
      notificationId: r.notification_id ? String(r.notification_id) : undefined,
      recipientUserId: r.recipient_user_id ? String(r.recipient_user_id) : undefined,
      branchId: r.branch_id ? String(r.branch_id) : undefined,
      channel: String(r.channel),
      provider: String(r.provider),
      recipient: String(r.recipient),
      subject: r.subject ? String(r.subject) : undefined,
      status: String(r.status) as NotificationDeliveryStatus,
      attempts: Number(r.attempts || 1),
      providerMessageId: r.provider_message_id ? String(r.provider_message_id) : undefined,
      errorMessage: r.error_message ? String(r.error_message) : undefined,
      failedAt: r.failed_at ? new Date(String(r.failed_at)).toISOString() : undefined,
      nextRetryAt: r.next_retry_at ? new Date(String(r.next_retry_at)).toISOString() : undefined,
      metadata: parseJsonObject(r.metadata_json),
      createdAt: new Date(String(r.created_at)).toISOString(),
    };
  }
}
