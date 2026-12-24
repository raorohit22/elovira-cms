/**
 * @fileoverview User Notification Preferences & Quiet Hours / DND Service
 * @module modules/notifications/services/notification-preferences.service
 */

import { Injectable, Optional } from '@nestjs/common';
import type {
  NotificationCategory,
  NotificationCategoryPreference,
  NotificationChannelAvailability,
  NotificationDeliveryChannel,
  NotificationDigestFrequency,
  NotificationPreferencesPayload,
  NotificationPriority,
  UpdateNotificationPreferencesRequest,
} from '@elovira/contracts';
import { NOTIFICATION_CATEGORY_DEFINITIONS } from '../constants/notification-rules.catalog';
import { NotificationGovernanceRepository } from '../repositories/notification-governance.repository';
import { OmnichannelDispatcherService } from './omnichannel-dispatcher.service';
import { isTimestampWithinQuietHours } from './notifications.mapper';

@Injectable()
export class NotificationPreferencesService {
  constructor(
    @Optional() private readonly governanceRepo?: NotificationGovernanceRepository,
    @Optional() private readonly omnichannel?: OmnichannelDispatcherService,
  ) {}

  async getUserPreferences(tenantId: string, userId: string): Promise<NotificationPreferencesPayload> {
    const rows = this.governanceRepo
      ? await this.governanceRepo.listUserPreferences(tenantId, userId)
      : [];
    const globalRow = rows.find((r) => r.category === '*' && r.notificationType === '*');

    const categories: NotificationCategoryPreference[] = NOTIFICATION_CATEGORY_DEFINITIONS.map((def) => {
      const override = rows.find((r) => r.category === def.category && r.notificationType === '*');
      return {
        category: def.category,
        label: def.label,
        description: def.description,
        inAppEnabled: override ? override.inAppEnabled : def.defaultInApp,
        emailEnabled: override ? override.emailEnabled : def.defaultEmail,
        smsEnabled: override ? override.smsEnabled : def.defaultSms,
        whatsappEnabled: override ? override.whatsappEnabled : def.defaultWhatsapp,
        frequency: override?.frequency || globalRow?.frequency || 'immediate',
      };
    });

    const channels = await this.buildChannelAvailability(tenantId);

    return {
      quietHoursEnabled: globalRow?.quietHoursEnabled ?? false,
      quietHoursStart: globalRow?.quietHoursStart || '22:00',
      quietHoursEnd: globalRow?.quietHoursEnd || '07:00',
      timezone: globalRow?.timezone || 'UTC',
      bypassDndForCritical: globalRow?.bypassDndCritical ?? true,
      defaultFrequency: globalRow?.frequency || 'immediate',
      categories,
      channels,
      updatedAt: globalRow?.updatedAt,
    };
  }

  async updateUserPreferences(
    tenantId: string,
    userId: string,
    dto: UpdateNotificationPreferencesRequest,
  ): Promise<NotificationPreferencesPayload> {
    const current = await this.getUserPreferences(tenantId, userId);

    const nextGlobal = {
      category: '*',
      notificationType: '*',
      inAppEnabled: true,
      emailEnabled: true,
      smsEnabled: false,
      whatsappEnabled: false,
      frequency: (dto.defaultFrequency || current.defaultFrequency || 'immediate') as NotificationDigestFrequency,
      quietHoursEnabled: dto.quietHoursEnabled ?? current.quietHoursEnabled,
      quietHoursStart: dto.quietHoursStart || current.quietHoursStart,
      quietHoursEnd: dto.quietHoursEnd || current.quietHoursEnd,
      timezone: dto.timezone || current.timezone,
      bypassDndCritical: dto.bypassDndForCritical ?? current.bypassDndForCritical,
    };

    if (this.governanceRepo) {
      await this.governanceRepo.upsertUserPreference(tenantId, userId, nextGlobal);

      for (const patch of dto.categories || []) {
        const existing = current.categories.find((c) => c.category === patch.category);
        if (!existing) continue;
        await this.governanceRepo.upsertUserPreference(tenantId, userId, {
          category: patch.category,
          notificationType: '*',
          inAppEnabled: patch.inAppEnabled ?? existing.inAppEnabled,
          emailEnabled: patch.emailEnabled ?? existing.emailEnabled,
          smsEnabled: patch.smsEnabled ?? existing.smsEnabled,
          whatsappEnabled: patch.whatsappEnabled ?? existing.whatsappEnabled,
          frequency: (patch.frequency || existing.frequency || nextGlobal.frequency) as NotificationDigestFrequency,
          quietHoursEnabled: nextGlobal.quietHoursEnabled,
          quietHoursStart: nextGlobal.quietHoursStart,
          quietHoursEnd: nextGlobal.quietHoursEnd,
          timezone: nextGlobal.timezone,
          bypassDndCritical: nextGlobal.bypassDndCritical,
        });
      }
    }

    return this.getUserPreferences(tenantId, userId);
  }

  /**
   * Resolves effective delivery channels for a user considering category preferences,
   * Quiet Hours (DND), configured providers, and mandatory critical escalation bypass.
   */
  async resolveEffectiveChannels(params: {
    tenantId: string;
    userId: string;
    category: NotificationCategory;
    priority: NotificationPriority;
    requestedChannels: NotificationDeliveryChannel[];
    ruleBypassDnd?: boolean;
  }): Promise<{ channels: NotificationDeliveryChannel[]; deferredByDnd: boolean }> {
    const isCritical = params.priority === 'critical';
    const prefs = await this.getUserPreferences(params.tenantId, params.userId);
    const catPref = prefs.categories.find((c) => c.category === params.category);

    const inQuietHours =
      prefs.quietHoursEnabled &&
      isTimestampWithinQuietHours(new Date(), prefs.quietHoursStart, prefs.quietHoursEnd, prefs.timezone);

    const dndSuppressed = inQuietHours && !isCritical && !params.ruleBypassDnd;

    const channels = params.requestedChannels.filter((ch) => {
      if (ch === 'push') return false;
      if (isCritical) return ch === 'in_app' || ch === 'email';
      if (ch === 'in_app') return catPref ? catPref.inAppEnabled : true;
      if (dndSuppressed) return false;
      if (ch === 'email') return catPref ? catPref.emailEnabled : false;
      if (ch === 'sms') return catPref ? catPref.smsEnabled : false;
      if (ch === 'whatsapp') return catPref ? catPref.whatsappEnabled : false;
      return false;
    });

    if (isCritical && !channels.includes('in_app')) {
      channels.unshift('in_app');
    }

    return { channels, deferredByDnd: dndSuppressed };
  }

  private async buildChannelAvailability(tenantId: string): Promise<NotificationChannelAvailability[]> {
    const gateways = this.omnichannel ? await this.omnichannel.listGatewayConfigs(tenantId) : [];
    const smtpCfg = gateways.find((g) => g.key === 'smtp' && g.enabled);
    const sendgridCfg = gateways.find((g) => g.key === 'send-grid' && g.enabled);
    const smsCfg = gateways.find((g) => g.key === 'sms' && g.enabled);
    const waCfg = gateways.find((g) => g.key === 'whatsapp' && g.enabled);

    return [
      {
        channel: 'in_app',
        label: 'In-App Inbox & Real-Time Bell',
        configured: true,
        enabled: true,
        provider: 'elovira-ws',
      },
      {
        channel: 'email',
        label: 'Email (SMTP / SendGrid)',
        configured: Boolean(smtpCfg || sendgridCfg),
        enabled: Boolean(smtpCfg || sendgridCfg),
        provider: sendgridCfg ? 'send-grid' : smtpCfg ? 'smtp' : undefined,
        reason: smtpCfg || sendgridCfg ? undefined : 'No SMTP or SendGrid gateway configured in Email Settings',
      },
      {
        channel: 'sms',
        label: 'SMS (Twilio / Webhook)',
        configured: Boolean(smsCfg),
        enabled: Boolean(smsCfg),
        provider: smsCfg ? 'twilio/webhook' : undefined,
        reason: smsCfg ? undefined : 'No SMS gateway configured in SMS Gateways',
      },
      {
        channel: 'whatsapp',
        label: 'WhatsApp (Twilio / Webhook)',
        configured: Boolean(waCfg),
        enabled: Boolean(waCfg),
        provider: waCfg ? 'whatsapp' : undefined,
        reason: waCfg ? undefined : 'No WhatsApp gateway configured in SMS Gateways',
      },
      {
        channel: 'push',
        label: 'Browser / Mobile Push',
        configured: false,
        enabled: false,
        reason: 'Push provider (FCM/WebPush) is not configured for this deployment',
      },
    ];
  }
}
