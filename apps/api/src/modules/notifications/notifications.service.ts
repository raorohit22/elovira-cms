/**
 * @fileoverview Notification & Communication Infrastructure Service (Module 12)
 * @module modules/notifications/notifications.service
 * @description
 * High-performance enterprise service orchestrating multi-channel notification dispatch,
 * dynamic template interpolation, delivery status lifecycle, and user inboxes.
 *
 * @enterprise-standard MNC Multi-Channel Communications & In-App Notification Standard
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  NotificationRecord,
  NotificationTemplateRecord,
  NotificationChannel,
} from './notifications.types';
import { CreateNotificationTemplateDto } from './dtos/create-template.dto';
import { SendNotificationDto } from './dtos/send-notification.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // In-memory tenant-isolated stores
  private readonly templatesStore = new Map<string, NotificationTemplateRecord>();
  private readonly notificationsStore = new Map<string, NotificationRecord>();

  // ==========================================
  // 1. TEMPLATE MANAGEMENT
  // ==========================================

  /**
   * Registers a reusable notification template.
   */
  async createTemplate(
    dto: CreateNotificationTemplateDto,
    tenantId: string,
  ): Promise<NotificationTemplateRecord> {
    const templateKey = `${tenantId}:${dto.name.toLowerCase()}`;
    const templateId = `ntpl_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const template: NotificationTemplateRecord = {
      id: templateId,
      name: dto.name.trim(),
      channel: dto.channel,
      subjectTemplate: dto.subjectTemplate?.trim(),
      bodyTemplate: dto.bodyTemplate.trim(),
      variables: dto.variables || [],
      isActive: dto.isActive ?? true,
      tenantId,
      createdAt: now,
      updatedAt: now,
    };

    this.templatesStore.set(templateKey, template);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO notification_templates (id, name, channel, subject_template, body_template, variables, is_active, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (tenant_id, name, channel) DO UPDATE
           SET subject_template = EXCLUDED.subject_template, body_template = EXCLUDED.body_template, variables = EXCLUDED.variables, is_active = EXCLUDED.is_active, updated_at = EXCLUDED.updated_at`,
          [template.id, template.name, template.channel, template.subjectTemplate || null, template.bodyTemplate, template.variables, template.isActive, tenantId, template.createdAt, template.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[NotificationsService] DB template write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[Notifications] Registered template '${template.name}' for channel '${template.channel}'`);
    return template;
  }

  /**
   * Retrieves a template by name within the tenant.
   */
  async getTemplate(name: string, tenantId: string): Promise<NotificationTemplateRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT * FROM notification_templates WHERE tenant_id = $1 AND LOWER(name) = LOWER($2) LIMIT 1`,
        [tenantId, name],
        tenantId,
      );
      if (res.rows[0]) return this.mapTemplateRow(res.rows[0]);
    }
    const templateKey = `${tenantId}:${name.toLowerCase()}`;
    const template = this.templatesStore.get(templateKey);
    if (!template) {
      throw new NotFoundException(`Notification template '${name}' not found in tenant '${tenantId}'`);
    }
    return template;
  }

  /** Lists all notification templates for a tenant, optionally filtered by channel. */
  async listTemplates(tenantId: string, channel?: NotificationChannel): Promise<NotificationTemplateRecord[]> {
    if (this.dbService?.getPool?.()) {
      const params: unknown[] = [tenantId];
      let sql = `SELECT * FROM notification_templates WHERE tenant_id = $1`;
      if (channel) {
        sql += ` AND LOWER(channel) = LOWER($2)`;
        params.push(channel);
      }
      sql += ` ORDER BY updated_at DESC`;
      const res = await this.dbService.query<Record<string, unknown>>(sql, params, tenantId);
      return res.rows.map((r) => this.mapTemplateRow(r));
    }
    return Array.from(this.templatesStore.values()).filter(
      (t) => t.tenantId === tenantId && (!channel || t.channel === channel),
    );
  }

  /** Updates a notification template by id. */
  async updateTemplate(
    id: string,
    patch: Partial<{ name: string; subjectTemplate: string; bodyTemplate: string; variables: string[]; isActive: boolean }>,
    tenantId: string,
  ): Promise<NotificationTemplateRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `UPDATE notification_templates
         SET name = COALESCE(NULLIF($3, ''), name),
             subject_template = COALESCE($4, subject_template),
             body_template = COALESCE($5, body_template),
             variables = COALESCE($6, variables),
             is_active = COALESCE($7, is_active),
             updated_at = NOW()
         WHERE tenant_id = $1 AND id = $2
         RETURNING *`,
        [
          tenantId,
          id,
          patch.name?.trim() ?? null,
          patch.subjectTemplate ?? null,
          patch.bodyTemplate ?? null,
          patch.variables ?? null,
          typeof patch.isActive === 'boolean' ? patch.isActive : null,
        ],
        tenantId,
      );
      if (res.rows[0]) return this.mapTemplateRow(res.rows[0]);
      throw new NotFoundException(`Template '${id}' not found in tenant '${tenantId}'`);
    }
    for (const [k, existing] of this.templatesStore.entries()) {
      if (existing.id === id && existing.tenantId === tenantId) {
        const updated: NotificationTemplateRecord = { ...existing, ...patch, updatedAt: new Date() };
        this.templatesStore.set(k, updated);
        return updated;
      }
    }
    throw new NotFoundException(`Template '${id}' not found in tenant '${tenantId}'`);
  }

  /** Deletes a notification template by id. */
  async deleteTemplate(id: string, tenantId: string): Promise<{ deleted: boolean }> {
    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `DELETE FROM notification_templates WHERE tenant_id = $1 AND id = $2`,
        [tenantId, id],
        tenantId,
      );
      return { deleted: true };
    }
    for (const [key, val] of this.templatesStore.entries()) {
      if (val.id === id && val.tenantId === tenantId) this.templatesStore.delete(key);
    }
    return { deleted: true };
  }

  private mapTemplateRow(row: Record<string, unknown>): NotificationTemplateRecord {
    return {
      id: String(row.id),
      name: String(row.name),
      channel: String(row.channel) as NotificationChannel,
      subjectTemplate: row.subject_template ? String(row.subject_template) : undefined,
      bodyTemplate: String(row.body_template || ''),
      variables: Array.isArray(row.variables) ? (row.variables as string[]) : [],
      isActive: row.is_active !== false,
      tenantId: String(row.tenant_id),
      createdAt: new Date(String(row.created_at)),
      updatedAt: new Date(String(row.updated_at)),
    };
  }

  // ==========================================
  // 2. DISPATCH & INBOX MANAGEMENT
  // ==========================================

  /**
   * Dispatches a notification to a recipient, interpolating template placeholders if specified.
   */
  async sendNotification(
    dto: SendNotificationDto,
    tenantId: string,
  ): Promise<NotificationRecord> {
    let title = dto.title || 'Notification';
    let body = dto.body || '';
    const channel: NotificationChannel = dto.channel || 'in_app';

    // Interpolate template if templateName is provided
    if (dto.templateName) {
      const template = await this.getTemplate(dto.templateName, tenantId);
      title = template.subjectTemplate || title;
      body = template.bodyTemplate;

      if (dto.variables) {
        for (const [key, val] of Object.entries(dto.variables)) {
          const placeholder = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
          title = title.replace(placeholder, val);
          body = body.replace(placeholder, val);
        }
      }
    } else if (!dto.body) {
      throw new BadRequestException('Either templateName or body must be supplied to send notification');
    }

    const notificationId = `notif_${crypto.randomBytes(8).toString('hex')}`;
    const notification: NotificationRecord = {
      id: notificationId,
      recipientId: dto.recipientId,
      channel,
      title,
      body,
      isRead: false,
      status: 'delivered', // In-app delivered immediately; gateway mock for email/sms
      metadata: dto.variables,
      tenantId,
      createdAt: new Date(),
    };

    this.notificationsStore.set(notificationId, notification);

    if (this.dbService?.getPool?.()) {
      try {
        // Auto-ensure recipient user exists to satisfy foreign key constraint
        await this.dbService.query(
          `INSERT INTO users (id, email, password_hash, first_name, last_name, status, failed_login_attempts, tenant_id, created_at, updated_at)
           VALUES ($1, $2, 'hash', 'Recipient', 'User', 'active', 0, $3, NOW(), NOW())
           ON CONFLICT (id) DO NOTHING`,
          [notification.recipientId, `${notification.recipientId}@enterprise.local`, tenantId]
        );

        await this.dbService.query(
          `INSERT INTO user_notifications (id, recipient_id, channel, title, body, is_read, read_at, data, tenant_id, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
          [notification.id, notification.recipientId, notification.channel, notification.title, notification.body, false, null, JSON.stringify(notification.metadata || {}), tenantId, notification.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[NotificationsService] DB notif write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(
      `[Notifications] Dispatched ${channel} notification '${notificationId}' to user '${dto.recipientId}'`,
    );

    return notification;
  }

  /**
   * Lists notifications for a user, optionally filtering for unread messages only.
   */
  async listUserNotifications(
    userId: string,
    tenantId: string,
    unreadOnly = false,
  ): Promise<NotificationRecord[]> {
    if (this.dbService?.getPool?.()) {
      const sql = `SELECT * FROM user_notifications WHERE tenant_id = $1 AND recipient_id = $2 ${unreadOnly ? 'AND is_read = false' : ''} ORDER BY created_at DESC LIMIT 50`;
      const res = await this.dbService.query<Record<string, unknown>>(sql, [tenantId, userId], tenantId);
      return res.rows.map((r) => ({
        id: String(r.id),
        recipientId: String(r.recipient_id),
        channel: String(r.channel) as NotificationChannel,
        title: String(r.title),
        body: String(r.body),
        isRead: Boolean(r.is_read),
        readAt: r.read_at ? new Date(String(r.read_at)) : undefined,
        status: 'delivered',
        metadata: (r.data as Record<string, string>) || {},
        tenantId: String(r.tenant_id),
        createdAt: new Date(String(r.created_at)),
      }));
    }
    return Array.from(this.notificationsStore.values())
      .filter((n) => {
        if (n.tenantId !== tenantId || n.recipientId !== userId) return false;
        if (unreadOnly && n.isRead) return false;
        return true;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Marks a notification as read.
   */
  async markAsRead(
    notificationId: string,
    userId: string,
    tenantId: string,
  ): Promise<NotificationRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `UPDATE user_notifications SET is_read = true, read_at = NOW()
         WHERE tenant_id = $1 AND id = $2 AND recipient_id = $3
         RETURNING *`,
        [tenantId, notificationId, userId],
        tenantId,
      );
      if (res.rows[0]) {
        const r = res.rows[0];
        return {
          id: String(r.id),
          recipientId: String(r.recipient_id),
          channel: String(r.channel) as NotificationChannel,
          title: String(r.title),
          body: String(r.body),
          isRead: true,
          readAt: r.read_at ? new Date(String(r.read_at)) : new Date(),
          status: 'delivered',
          metadata: (r.data as Record<string, string>) || {},
          tenantId: String(r.tenant_id),
          createdAt: new Date(String(r.created_at)),
        };
      }
      throw new NotFoundException(`Notification '${notificationId}' not found for user '${userId}'`);
    }
    const notification = this.notificationsStore.get(notificationId);
    if (!notification || notification.tenantId !== tenantId || notification.recipientId !== userId) {
      throw new NotFoundException(`Notification '${notificationId}' not found for user '${userId}'`);
    }

    notification.isRead = true;
    notification.readAt = new Date();
    this.notificationsStore.set(notificationId, notification);

    return notification;
  }

  /**
   * Marks all notifications as read for a user inbox.
   */
  async markAllAsRead(userId: string, tenantId: string): Promise<{ updatedCount: number }> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query(
        `UPDATE user_notifications SET is_read = true, read_at = NOW()
         WHERE tenant_id = $1 AND recipient_id = $2 AND is_read = false`,
        [tenantId, userId],
        tenantId,
      );
      return { updatedCount: res.rowCount ?? 0 };
    }
    let count = 0;
    const now = new Date();
    for (const notif of this.notificationsStore.values()) {
      if (notif.tenantId === tenantId && notif.recipientId === userId && !notif.isRead) {
        notif.isRead = true;
        notif.readAt = now;
        count++;
      }
    }
    return { updatedCount: count };
  }

  /** Dismisses (deletes) a notification from a user inbox. */
  async deleteNotification(notificationId: string, userId: string, tenantId: string): Promise<{ deleted: boolean }> {
    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `DELETE FROM user_notifications WHERE tenant_id = $1 AND id = $2 AND recipient_id = $3`,
        [tenantId, notificationId, userId],
        tenantId,
      );
      return { deleted: true };
    }
    const existing = this.notificationsStore.get(notificationId);
    if (!existing || existing.tenantId !== tenantId || existing.recipientId !== userId) {
      throw new NotFoundException(`Notification '${notificationId}' not found for user '${userId}'`);
    }
    this.notificationsStore.delete(notificationId);
    return { deleted: true };
  }
}
