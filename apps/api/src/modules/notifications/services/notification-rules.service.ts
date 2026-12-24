/**
 * @fileoverview Admin Notification Event Rules & Retention Governance Service
 * @module modules/notifications/services/notification-rules.service
 */

import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import type {
  NotificationEventRuleRecord,
  NotificationRetentionPolicy,
  UpdateNotificationEventRuleRequest,
} from '@elovira/contracts';
import { SettingsService } from '../../settings/settings.service';
import { NotificationGovernanceRepository } from '../repositories/notification-governance.repository';
import { NotificationsInboxRepository } from '../repositories/notifications-inbox.repository';

const DEFAULT_RETENTION_POLICY: NotificationRetentionPolicy = {
  readRetentionDays: 90,
  archivedRetentionDays: 180,
  dismissedRetentionDays: 30,
  deliveryLogRetentionDays: 90,
};

@Injectable()
export class NotificationRulesService {
  private readonly memoryRetention = new Map<string, NotificationRetentionPolicy>();

  constructor(
    private readonly governanceRepo: NotificationGovernanceRepository,
    @Optional() private readonly inboxRepo?: NotificationsInboxRepository,
    @Optional() private readonly settingsService?: SettingsService,
  ) {}

  async listRules(tenantId: string): Promise<NotificationEventRuleRecord[]> {
    return this.governanceRepo.listRules(tenantId);
  }

  async getRule(tenantId: string, eventKey: string): Promise<NotificationEventRuleRecord | null> {
    return this.governanceRepo.getRule(tenantId, eventKey);
  }

  async updateRule(
    tenantId: string,
    eventKey: string,
    patch: UpdateNotificationEventRuleRequest,
  ): Promise<NotificationEventRuleRecord> {
    const updated = await this.governanceRepo.updateRule(tenantId, eventKey, patch);
    if (!updated) {
      throw new NotFoundException(`Notification rule '${eventKey}' not found in tenant '${tenantId}'`);
    }
    return updated;
  }

  async getRetentionPolicy(tenantId: string): Promise<NotificationRetentionPolicy> {
    if (this.settingsService) {
      try {
        const stored = await this.settingsService.getSetting(
          'notifications.retention_policy',
          tenantId,
        );
        if (stored && typeof stored === 'object') {
          const obj = stored as Partial<NotificationRetentionPolicy>;
          return {
            readRetentionDays: Number(obj.readRetentionDays || DEFAULT_RETENTION_POLICY.readRetentionDays),
            archivedRetentionDays: Number(obj.archivedRetentionDays || DEFAULT_RETENTION_POLICY.archivedRetentionDays),
            dismissedRetentionDays: Number(obj.dismissedRetentionDays || DEFAULT_RETENTION_POLICY.dismissedRetentionDays),
            deliveryLogRetentionDays: Number(obj.deliveryLogRetentionDays || DEFAULT_RETENTION_POLICY.deliveryLogRetentionDays),
          };
        }
      } catch {
        // Fallback cleanly to defaults
      }
    }
    return this.memoryRetention.get(tenantId) || { ...DEFAULT_RETENTION_POLICY };
  }

  async updateRetentionPolicy(
    tenantId: string,
    patch: Partial<NotificationRetentionPolicy>,
  ): Promise<NotificationRetentionPolicy> {
    const current = await this.getRetentionPolicy(tenantId);
    const next: NotificationRetentionPolicy = {
      readRetentionDays: patch.readRetentionDays ?? current.readRetentionDays,
      archivedRetentionDays: patch.archivedRetentionDays ?? current.archivedRetentionDays,
      dismissedRetentionDays: patch.dismissedRetentionDays ?? current.dismissedRetentionDays,
      deliveryLogRetentionDays: patch.deliveryLogRetentionDays ?? current.deliveryLogRetentionDays,
    };
    this.memoryRetention.set(tenantId, next);

    if (this.settingsService) {
      await this.settingsService.setSetting(
        {
          key: 'notifications.retention_policy',
          value: next as unknown as Record<string, unknown>,
          isEncrypted: false,
          description: 'Notification inbox & delivery log retention policy',
        },
        tenantId,
      );
    }

    return next;
  }

  async runRetentionCleanup(tenantId: string): Promise<{ purgedCount: number }> {
    const policy = await this.getRetentionPolicy(tenantId);
    const purgedCount = this.inboxRepo ? await this.inboxRepo.purgeByRetention(tenantId, policy) : 0;
    return { purgedCount };
  }
}
