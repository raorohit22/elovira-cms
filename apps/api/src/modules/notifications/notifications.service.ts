/**
 * @fileoverview Centralized Notification & Inbox Lifecycle Service (Module 12)
 * @module modules/notifications/notifications.service
 */

import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  NotificationBulkActionResponse,
  NotificationCenterItem,
  NotificationInboxQuery,
  NotificationInboxResponse,
  NotificationInboxSummary,
  NotificationRealtimeEvent,
} from '@elovira/contracts';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CreateNotificationTemplateDto } from './dtos/create-template.dto';
import { SendNotificationDto } from './dtos/send-notification.dto';
import { BulkNotificationActionDto } from './dtos/inbox-query.dto';
import {
  CreateStructuredNotificationInput,
  NotificationChannel,
  NotificationRecord,
  NotificationTemplateRecord,
} from './notifications.types';
import { NotificationsInboxRepository } from './repositories/notifications-inbox.repository';
import { OmnichannelDispatcherService } from './services/omnichannel-dispatcher.service';

export type NotificationRealtimeListener = (event: NotificationRealtimeEvent) => Promise<void> | void;

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly templatesStore = new Map<string, NotificationTemplateRecord>();
  private readonly fallbackInboxRepo: NotificationsInboxRepository;
  private readonly realtimeListeners = new Set<NotificationRealtimeListener>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly injectedInboxRepo?: NotificationsInboxRepository,
    @Optional() private readonly omnichannel?: OmnichannelDispatcherService,
  ) {
    this.fallbackInboxRepo = new NotificationsInboxRepository(this.dbService);
  }

  private get inboxRepo(): NotificationsInboxRepository {
    return this.injectedInboxRepo || this.fallbackInboxRepo;
  }

  /** Registers an internal real-time fanout subscriber (e.g. NotificationRealtimeGateway). */
  registerRealtimeListener(listener: NotificationRealtimeListener): () => void {
    this.realtimeListeners.add(listener);
    return () => {
      this.realtimeListeners.delete(listener);
    };
  }

  private async emitRealtime(event: NotificationRealtimeEvent): Promise<void> {
    for (const listener of this.realtimeListeners) {
      try {
        await listener(event);
      } catch (err) {
        this.logger.warn(`[Notifications] Realtime listener error: ${(err as Error).message}`);
      }
    }
  }

  // ==========================================
  // 1. TEMPLATE MANAGEMENT
  // ==========================================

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
    return template;
  }

  async getTemplate(name: string, tenantId: string): Promise<NotificationTemplateRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT * FROM notification_templates WHERE tenant_id = $1 AND LOWER(name) = LOWER($2) LIMIT 1`,
        [tenantId, name],
        tenantId,
      );
      if (res.rows[0]) return this.mapTemplateRow(res.rows[0]);
    }
    const template = this.templatesStore.get(`${tenantId}:${name.toLowerCase()}`);
    if (!template) {
      throw new NotFoundException(`Notification template '${name}' not found in tenant '${tenantId}'`);
    }
    return template;
  }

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

  // ==========================================
  // 2. NOTIFICATION CREATION & DISPATCH
  // ==========================================

  /** Creates a structured notification idempotently and pushes real-time update to connected sessions. */
  async createStructuredNotification(
    input: CreateStructuredNotificationInput,
  ): Promise<NotificationCenterItem | null> {
    const created = await this.inboxRepo.insertNotification(input);
    if (!created) return null;

    const summary = await this.inboxRepo.getInboxSummary(input.tenantId, input.recipientId);
    await this.emitRealtime({
      type: 'notification.created',
      tenantId: input.tenantId,
      userId: input.recipientId,
      notification: created,
      summary,
      timestamp: new Date().toISOString(),
    });
    return created;
  }

  /** Legacy + direct send endpoint supporting template interpolation and external channel routing. */
  async sendNotification(
    dto: SendNotificationDto,
    tenantId: string,
  ): Promise<NotificationRecord> {
    let title = dto.title || 'Notification';
    let body = dto.body || '';
    const channel: NotificationChannel = dto.channel || 'in_app';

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

    const created = await this.createStructuredNotification({
      tenantId,
      recipientId: dto.recipientId,
      channel,
      category: 'system',
      type: dto.templateName ? `template.${dto.templateName}` : 'system.manual',
      title,
      body,
      priority: 'normal',
      sourceModule: 'notifications',
      metadata: dto.variables || {},
    });

    if (this.omnichannel && (channel === 'email' || channel === 'sms' || channel === 'whatsapp')) {
      await this.omnichannel.dispatch(tenantId, {
        recipientUserId: dto.recipientId,
        category: 'system',
        title,
        message: body,
        channelPriority: [channel.toUpperCase() as 'EMAIL' | 'SMS' | 'WHATSAPP'],
        notificationId: created?.id,
        metadata: dto.variables || {},
      });
    }

    if (!created) {
      throw new NotFoundException(`Active recipient '${dto.recipientId}' not found in tenant '${tenantId}'`);
    }
    return this.toLegacyRecord(created);
  }

  // ==========================================
  // 3. NOTIFICATION CENTER INBOX & LIFECYCLE
  // ==========================================

  async queryInbox(
    userId: string,
    tenantId: string,
    query: NotificationInboxQuery,
  ): Promise<NotificationInboxResponse> {
    return this.inboxRepo.queryInbox(tenantId, userId, query);
  }

  async getUnreadSummary(userId: string, tenantId: string): Promise<NotificationInboxSummary> {
    return this.inboxRepo.getInboxSummary(tenantId, userId);
  }

  async getNotificationById(
    notificationId: string,
    userId: string,
    tenantId: string,
  ): Promise<NotificationCenterItem> {
    const item = await this.inboxRepo.findById(tenantId, userId, notificationId);
    if (!item || item.status === 'dismissed') {
      throw new NotFoundException(`Notification '${notificationId}' not found for user '${userId}'`);
    }
    return item;
  }

  /** Backward-compatible array list consumed by existing unit tests. */
  async listUserNotifications(
    userId: string,
    tenantId: string,
    unreadOnly = false,
  ): Promise<NotificationRecord[]> {
    const page = await this.inboxRepo.queryInbox(tenantId, userId, {
      tab: unreadOnly ? 'unread' : 'all',
      page: 1,
      pageSize: 50,
    });
    return page.items.map((item) => this.toLegacyRecord(item));
  }

  async markAsRead(
    notificationId: string,
    userId: string,
    tenantId: string,
  ): Promise<NotificationRecord> {
    const updated = await this.inboxRepo.updateStatus(tenantId, userId, notificationId, 'read');
    if (!updated) {
      throw new NotFoundException(`Notification '${notificationId}' not found for user '${userId}'`);
    }
    const summary = await this.inboxRepo.getInboxSummary(tenantId, userId);
    await this.emitRealtime({
      type: 'notification.updated',
      tenantId,
      userId,
      notification: updated,
      summary,
      timestamp: new Date().toISOString(),
    });
    return this.toLegacyRecord(updated);
  }

  async markAsUnread(
    notificationId: string,
    userId: string,
    tenantId: string,
  ): Promise<NotificationCenterItem> {
    const updated = await this.inboxRepo.updateStatus(tenantId, userId, notificationId, 'unread');
    if (!updated) {
      throw new NotFoundException(`Notification '${notificationId}' not found for user '${userId}'`);
    }
    const summary = await this.inboxRepo.getInboxSummary(tenantId, userId);
    await this.emitRealtime({
      type: 'notification.updated',
      tenantId,
      userId,
      notification: updated,
      summary,
      timestamp: new Date().toISOString(),
    });
    return updated;
  }

  async archiveNotification(
    notificationId: string,
    userId: string,
    tenantId: string,
  ): Promise<NotificationCenterItem> {
    const updated = await this.inboxRepo.updateStatus(tenantId, userId, notificationId, 'archived');
    if (!updated) {
      throw new NotFoundException(`Notification '${notificationId}' not found for user '${userId}'`);
    }
    const summary = await this.inboxRepo.getInboxSummary(tenantId, userId);
    await this.emitRealtime({
      type: 'notification.updated',
      tenantId,
      userId,
      notification: updated,
      summary,
      timestamp: new Date().toISOString(),
    });
    return updated;
  }

  async markAllAsRead(userId: string, tenantId: string): Promise<{ updatedCount: number; summary: NotificationInboxSummary }> {
    const updatedCount = await this.inboxRepo.markAllAsRead(tenantId, userId);
    const summary = await this.inboxRepo.getInboxSummary(tenantId, userId);
    await this.emitRealtime({
      type: 'notification.read_all',
      tenantId,
      userId,
      updatedCount,
      summary,
      timestamp: new Date().toISOString(),
    });
    return { updatedCount, summary };
  }

  /** Soft lifecycle dismissal — retains record in DB until retention cleanup removes it. */
  async deleteNotification(
    notificationId: string,
    userId: string,
    tenantId: string,
  ): Promise<{ deleted: boolean }> {
    const updated = await this.inboxRepo.updateStatus(tenantId, userId, notificationId, 'dismissed');
    if (!updated) {
      throw new NotFoundException(`Notification '${notificationId}' not found for user '${userId}'`);
    }
    const summary = await this.inboxRepo.getInboxSummary(tenantId, userId);
    await this.emitRealtime({
      type: 'notification.updated',
      tenantId,
      userId,
      notification: updated,
      summary,
      timestamp: new Date().toISOString(),
    });
    return { deleted: true };
  }

  async bulkAction(
    userId: string,
    tenantId: string,
    dto: BulkNotificationActionDto,
  ): Promise<NotificationBulkActionResponse> {
    const result = await this.inboxRepo.bulkUpdateStatus(tenantId, userId, dto.ids, dto.action);
    const summary = await this.inboxRepo.getInboxSummary(tenantId, userId);
    await this.emitRealtime({
      type: 'notification.bulk_updated',
      tenantId,
      userId,
      action: dto.action,
      updatedIds: result.updatedIds,
      summary,
      timestamp: new Date().toISOString(),
    });
    return {
      action: dto.action,
      updatedCount: result.updatedCount,
      updatedIds: result.updatedIds,
      summary,
    };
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

  private toLegacyRecord(item: NotificationCenterItem): NotificationRecord {
    return {
      id: item.id,
      recipientId: item.recipientId,
      actorId: item.actorId,
      actor: item.actor,
      channel: item.channel,
      category: item.category,
      type: item.type,
      title: item.title,
      body: item.body,
      priority: item.priority,
      lifecycleStatus: item.status,
      isRead: item.isRead,
      readAt: item.readAt ? new Date(item.readAt) : undefined,
      archivedAt: item.archivedAt ? new Date(item.archivedAt) : undefined,
      dismissedAt: item.dismissedAt ? new Date(item.dismissedAt) : undefined,
      expiresAt: item.expiresAt ? new Date(item.expiresAt) : undefined,
      status: 'delivered',
      sourceModule: item.sourceModule,
      branchId: item.branchId,
      departmentId: item.departmentId,
      entityType: item.entityType,
      entityId: item.entityId,
      entityReference: item.entityReference,
      actionMetadata: item.actionMetadata,
      metadata: item.metadata,
      tenantId: item.tenantId,
      createdAt: new Date(item.createdAt),
    };
  }
}
