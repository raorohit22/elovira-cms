/**
 * @fileoverview Omnichannel Notification Dispatch Pipeline (Email, SMS, WhatsApp, Push, In-App)
 * @module modules/notifications/services/omnichannel-dispatcher.service
 */

import { BadRequestException, Injectable, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { SettingsService } from '../../settings/settings.service';
import {
  insertDeliveryLog,
  lookupRecipientContact,
  sendEmailViaGateway,
  sendSmsOrWhatsappViaGateway,
  type GatewaySendResult,
  type SmsGatewayConfig,
  type SmtpGatewayConfig,
} from './messaging-gateway.helper';

export type NotificationChannel = 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH' | 'IN_APP';

export interface DispatchResult {
  dispatchId: string;
  tenantId: string;
  recipientUserId: string;
  finalChannel: NotificationChannel;
  delivered: boolean;
  attemptedChannels: NotificationChannel[];
  fallbackOccurred: boolean;
  provider?: string;
  messageId?: string;
  error?: string;
  timestamp: string;
}

@Injectable()
export class OmnichannelDispatcherService {
  private readonly logger = new Logger(OmnichannelDispatcherService.name);
  private readonly dispatches = new Map<string, DispatchResult>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly settingsService?: SettingsService,
  ) {}

  /** Dispatches a notification across a prioritized channel waterfall with failover and DB logging. */
  async dispatch(
    tenantId: string,
    params: {
      recipientUserId: string;
      recipientEmail?: string;
      recipientPhone?: string;
      category: string;
      title: string;
      message: string;
      channelPriority: NotificationChannel[];
      metadata?: Record<string, unknown>;
    },
  ): Promise<DispatchResult> {
    const dispatchId = `disp_${crypto.randomBytes(8).toString('hex')}`;
    const attemptedChannels: NotificationChannel[] = [];
    let finalChannel: NotificationChannel = params.channelPriority[0] || 'IN_APP';
    let lastAttempt: GatewaySendResult = { delivered: false, provider: 'none', error: 'No channels configured' };

    for (const channel of params.channelPriority) {
      attemptedChannels.push(channel);
      lastAttempt = await this.executeChannel(tenantId, channel, params);

      await insertDeliveryLog(this.dbService, tenantId, {
        dispatchId,
        channel,
        provider: lastAttempt.provider,
        recipient: channel === 'EMAIL' ? params.recipientEmail || params.recipientUserId : params.recipientPhone || params.recipientUserId,
        subject: params.title,
        body: params.message,
        status: lastAttempt.delivered ? 'DELIVERED' : 'FAILED',
        providerMessageId: lastAttempt.messageId,
        errorMessage: lastAttempt.error,
        metadata: params.metadata,
      });

      if (lastAttempt.delivered) {
        finalChannel = channel;
        this.logger.log(`[Omnichannel] Delivered ${params.category} to ${params.recipientUserId} via ${channel}`);
        break;
      }
      this.logger.warn(`[Omnichannel] ${channel} failed (${lastAttempt.error}); trying fallback`);
    }

    const result: DispatchResult = {
      dispatchId,
      tenantId,
      recipientUserId: params.recipientUserId,
      finalChannel,
      delivered: lastAttempt.delivered,
      attemptedChannels,
      fallbackOccurred: attemptedChannels.length > 1,
      provider: lastAttempt.provider,
      messageId: lastAttempt.messageId,
      error: lastAttempt.delivered ? undefined : lastAttempt.error,
      timestamp: new Date().toISOString(),
    };
    this.dispatches.set(`${tenantId}:${dispatchId}`, result);
    return result;
  }

  private async executeChannel(
    tenantId: string,
    channel: NotificationChannel,
    params: { recipientUserId: string; recipientEmail?: string; recipientPhone?: string; title: string; message: string },
  ): Promise<GatewaySendResult> {
    if (!this.dbService && !this.settingsService) {
      return { delivered: true, provider: `memory:${channel.toLowerCase()}`, messageId: `mem_${Date.now()}` };
    }

    if (channel === 'EMAIL') {
      const targetEmail = params.recipientEmail || (await lookupRecipientContact(this.dbService, tenantId, params.recipientUserId))?.email;
      if (!targetEmail) return { delivered: false, provider: 'smtp', error: 'Recipient email address unavailable' };
      const cfg = await this.readDecryptedConfig<SmtpGatewayConfig>(tenantId, ['messaging.smtp', 'messaging.send-grid', 'messaging.email']);
      return sendEmailViaGateway(cfg, { to: targetEmail, subject: params.title, text: params.message });
    }

    if (channel === 'SMS' || channel === 'WHATSAPP') {
      const targetPhone = params.recipientPhone || (await lookupRecipientContact(this.dbService, tenantId, params.recipientUserId))?.phone;
      if (!targetPhone) return { delivered: false, provider: channel.toLowerCase(), error: 'Recipient phone number unavailable' };
      const key = channel === 'WHATSAPP' ? 'messaging.whatsapp' : 'messaging.sms';
      const cfg = await this.readDecryptedConfig<SmsGatewayConfig>(tenantId, [key, 'messaging.twilio']);
      return sendSmsOrWhatsappViaGateway(channel, cfg, { to: targetPhone, body: params.message });
    }

    return { delivered: true, provider: `internal:${channel.toLowerCase()}`, messageId: `inapp_${Date.now()}` };
  }

  async saveGatewayConfig(tenantId: string, channelKey: string, config: Record<string, unknown>) {
    if (!this.settingsService) throw new BadRequestException('SettingsService unavailable');
    const normalizedKey = `messaging.${channelKey.toLowerCase().trim()}`;
    return this.settingsService.setSetting(
      { key: normalizedKey, value: config, isEncrypted: true, description: `Messaging Gateway (${channelKey})` },
      tenantId,
    );
  }

  async listGatewayConfigs(tenantId: string) {
    const keys = ['smtp', 'send-grid', 'php-mailer', 'sms', 'whatsapp'];
    return Promise.all(
      keys.map(async (k) => {
        const settingKey = `messaging.${k}`;
        const raw = this.settingsService ? await this.settingsService.getDecryptedSetting(settingKey, tenantId) : null;
        const cfg = (raw as Record<string, unknown> | null) || {};
        const configured = Boolean(
          cfg.host || cfg.accountSid || cfg.sendgridApiKey || cfg.webhookUrl || (k === 'smtp' && process.env.SMTP_HOST),
        );
        return {
          key: k,
          settingKey,
          configured,
          enabled: cfg.isEnabled !== false && configured,
          summary: {
            host: cfg.host || (k === 'smtp' ? process.env.SMTP_HOST || '' : ''),
            port: cfg.port || (k === 'smtp' ? process.env.SMTP_PORT || '' : ''),
            fromEmail: cfg.fromEmail || '',
            fromNumber: cfg.fromNumber || '',
            hasSecret: Boolean(cfg.password || cfg.authToken || cfg.sendgridApiKey),
          },
        };
      }),
    );
  }

  async sendTestEmail(tenantId: string, toEmail: string): Promise<GatewaySendResult> {
    const cfg = await this.readDecryptedConfig<SmtpGatewayConfig>(tenantId, ['messaging.smtp', 'messaging.send-grid', 'messaging.email']);
    const result = await sendEmailViaGateway(cfg, {
      to: toEmail,
      subject: 'Elovira Clinical Messaging — SMTP Verification',
      text: `Verification email confirming tenant '${tenantId}' outbound mail transport is active.`,
    });
    await insertDeliveryLog(this.dbService, tenantId, {
      dispatchId: `test_email_${Date.now()}`,
      channel: 'EMAIL',
      provider: result.provider,
      recipient: toEmail,
      subject: 'SMTP Test Mail',
      body: 'Verification email',
      status: result.delivered ? 'DELIVERED' : 'FAILED',
      providerMessageId: result.messageId,
      errorMessage: result.error,
    });
    if (!result.delivered) throw new BadRequestException(result.error || 'Failed to deliver test email');
    return result;
  }

  async sendTestSmsOrWhatsapp(tenantId: string, channel: 'SMS' | 'WHATSAPP', toPhone: string, message?: string): Promise<GatewaySendResult> {
    const key = channel === 'WHATSAPP' ? 'messaging.whatsapp' : 'messaging.sms';
    const cfg = await this.readDecryptedConfig<SmsGatewayConfig>(tenantId, [key, 'messaging.twilio']);
    const body = message || `Elovira Clinical ${channel} verification (${new Date().toISOString()})`;
    const result = await sendSmsOrWhatsappViaGateway(channel, cfg, { to: toPhone, body });
    await insertDeliveryLog(this.dbService, tenantId, {
      dispatchId: `test_${channel.toLowerCase()}_${Date.now()}`,
      channel,
      provider: result.provider,
      recipient: toPhone,
      subject: `${channel} Test Dispatch`,
      body,
      status: result.delivered ? 'DELIVERED' : 'FAILED',
      providerMessageId: result.messageId,
      errorMessage: result.error,
    });
    if (!result.delivered) throw new BadRequestException(result.error || `Failed to send ${channel}`);
    return result;
  }

  async listDeliveryLogs(tenantId: string, limit = 50) {
    if (!this.dbService) return [];
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, dispatch_id, channel, provider, recipient, subject, status, provider_message_id, error_message, created_at
       FROM notification_delivery_logs WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [tenantId, limit],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      dispatchId: String(r.dispatch_id),
      channel: String(r.channel),
      provider: String(r.provider),
      recipient: String(r.recipient),
      subject: r.subject ? String(r.subject) : null,
      status: String(r.status),
      providerMessageId: r.provider_message_id ? String(r.provider_message_id) : null,
      errorMessage: r.error_message ? String(r.error_message) : null,
      createdAt: String(r.created_at),
    }));
  }

  async getStatus(tenantId: string, dispatchId: string): Promise<DispatchResult | null> {
    return this.dispatches.get(`${tenantId}:${dispatchId}`) || null;
  }

  private async readDecryptedConfig<T extends object>(tenantId: string, keys: string[]): Promise<T> {
    if (!this.settingsService) return {} as T;
    for (const key of keys) {
      const val = await this.settingsService.getDecryptedSetting(key, tenantId);
      if (val && typeof val === 'object') return val as T;
    }
    return {} as T;
  }
}
