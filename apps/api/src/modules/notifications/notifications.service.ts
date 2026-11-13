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
      name: dto.name.toLowerCase().trim(),
      channel: dto.channel,
      subjectTemplate: dto.subjectTemplate?.trim(),
      bodyTemplate: dto.bodyTemplate.trim(),
      variables: dto.variables || [],
      tenantId,
      createdAt: now,
      updatedAt: now,
    };

    this.templatesStore.set(templateKey, template);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO notification_templates (id, name, channel, subject_template, body_template, variables, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (id) DO UPDATE
           SET subject_template = EXCLUDED.subject_template, body_template = EXCLUDED.body_template, updated_at = EXCLUDED.updated_at`,
          [template.id, template.name, template.channel, template.subjectTemplate || null, template.bodyTemplate, template.variables, tenantId, template.createdAt, template.updatedAt],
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
    const templateKey = `${tenantId}:${name.toLowerCase()}`;
    const template = this.templatesStore.get(templateKey);
    if (!template) {
      throw new NotFoundException(`Notification template '${name}' not found in tenant '${tenantId}'`);
    }
    return template;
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
}
