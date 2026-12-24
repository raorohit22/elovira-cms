/**
 * @fileoverview Event-Driven Notification Subscriber & Background Queue Worker Registration
 * @module modules/notifications/services/notification-event-subscriber.service
 */

import { Injectable, Logger, OnModuleDestroy, OnModuleInit, Optional } from '@nestjs/common';
import type { NotificationDeliveryChannel } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { EventBusService, type PlatformEvent } from '../../events/event-bus.service';
import { JobQueueService, type QueuedJob } from '../../jobs/job-queue.service';
import { NotificationsService } from '../notifications.service';
import { mapDomainEventToNotificationSpec } from './notification-event-mapper';
import { NotificationPreferencesService } from './notification-preferences.service';
import { NotificationRecipientResolverService } from './notification-recipient-resolver.service';
import { NotificationRulesService } from './notification-rules.service';
import {
  OmnichannelDispatcherService,
  type NotificationChannel as OmniChannel,
} from './omnichannel-dispatcher.service';

@Injectable()
export class NotificationEventSubscriberService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationEventSubscriberService.name);
  private unsubscribeBus?: () => void;

  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly rulesService: NotificationRulesService,
    private readonly recipientResolver: NotificationRecipientResolverService,
    private readonly preferencesService: NotificationPreferencesService,
    private readonly omnichannel: OmnichannelDispatcherService,
    @Optional() private readonly eventBus?: EventBusService,
    @Optional() private readonly jobQueue?: JobQueueService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  onModuleInit(): void {
    if (this.eventBus) {
      this.unsubscribeBus = this.eventBus.subscribe('*', (evt) => this.handlePlatformEvent(evt));
      this.logger.log('[NotificationSubscriber] Subscribed to Platform EventBus (*)');
    }

    if (this.jobQueue) {
      this.jobQueue.registerWorker('clinic.appointment.reminder', (job) =>
        this.processAppointmentReminderJob(job),
      );
      this.jobQueue.registerWorker('clinic.followup.due_reminder', (job) =>
        this.processFollowUpReminderJob(job),
      );
      this.jobQueue.registerWorker('clinic.queue.midnight_reset', (job) =>
        this.processMidnightQueueResetJob(job),
      );
      this.jobQueue.registerWorker('notifications.dispatch', (job) =>
        this.processAsyncChannelDispatchJob(job),
      );
      this.jobQueue.registerWorker('notifications.retention_cleanup', (job) =>
        this.processRetentionCleanupJob(job),
      );
    }
  }

  onModuleDestroy(): void {
    this.unsubscribeBus?.();
    this.unsubscribeBus = undefined;
  }

  async handlePlatformEvent(event: PlatformEvent<Record<string, unknown>>): Promise<void> {
    const tenantId = event.tenantId || 'system';
    const rule = await this.rulesService.getRule(tenantId, event.name).catch(() => null);
    if (rule && !rule.isEnabled) return;

    const spec = mapDomainEventToNotificationSpec(event, rule);
    if (!spec) return;

    const recipients = await this.recipientResolver.resolveRecipients({
      tenantId,
      branchId: spec.branchId,
      actorId: event.actorId,
      excludeActor: spec.excludeActor,
      explicitUserIds: spec.explicitUserIds,
      practitionerIds: spec.practitionerIds,
      patientIds: spec.patientIds,
      roleCodesOrIds: spec.roleCodesOrIds,
      requiredAnyPermissions: spec.requiredAnyPermissions,
    });
    if (recipients.length === 0) return;

    const idempotencyKey = this.recipientResolver.buildIdempotencyKey(
      spec.eventKey,
      spec.entityId || spec.entityReference || event.id,
      rule?.cooldownSeconds ?? 0,
    );
    const requestedChannels: NotificationDeliveryChannel[] = rule?.channels?.length
      ? rule.channels
      : ['in_app'];
    const expiresAt = rule?.retentionDays
      ? new Date(Date.now() + rule.retentionDays * 86_400_000)
      : undefined;

    for (const recipientId of recipients) {
      const { channels } = await this.preferencesService.resolveEffectiveChannels({
        tenantId,
        userId: recipientId,
        category: spec.category,
        priority: spec.priority,
        requestedChannels,
        ruleBypassDnd: rule?.bypassDnd,
      });

      let notificationId: string | undefined;
      if (channels.includes('in_app')) {
        const created = await this.notificationsService.createStructuredNotification({
          tenantId,
          recipientId,
          actorId: event.actorId !== 'system' ? event.actorId : undefined,
          channel: 'in_app',
          category: spec.category,
          type: spec.eventKey,
          title: spec.title,
          body: spec.body,
          priority: spec.priority,
          sourceModule: spec.sourceModule,
          branchId: spec.branchId,
          entityType: spec.entityType,
          entityId: spec.entityId,
          entityReference: spec.entityReference,
          actionMetadata: spec.actionMetadata,
          metadata: spec.metadata,
          idempotencyKey,
          expiresAt,
        });
        notificationId = created?.id;
      }

      const externalChannels = channels.filter(
        (ch): ch is 'email' | 'sms' | 'whatsapp' => ch === 'email' || ch === 'sms' || ch === 'whatsapp',
      );
      if (externalChannels.length > 0) {
        const payload = {
          tenantId,
          recipientUserId: recipientId,
          notificationId,
          category: spec.category,
          title: spec.title,
          message: spec.body,
          branchId: spec.branchId,
          channelPriority: externalChannels.map((c) => c.toUpperCase() as OmniChannel),
          metadata: { ...spec.metadata, eventKey: spec.eventKey, priority: spec.priority },
        };
        if (this.jobQueue) {
          await this.jobQueue.enqueue('notifications.dispatch', payload, { attempts: 3 }, 'notifications');
        } else {
          await this.omnichannel.dispatch(tenantId, payload);
        }
      }
    }
  }

  private async processAppointmentReminderJob(job: QueuedJob<Record<string, unknown>>): Promise<void> {
    const tenantId = String(job.data.tenantId || job.tenantId || 'system');
    const appointmentId = String(job.data.appointmentId || '');
    const appointmentNumber = String(job.data.appointmentNumber || appointmentId);
    const patientId = String(job.data.patientId || '');
    const startTime = String(job.data.startTime || '');

    const recipients = await this.recipientResolver.resolveRecipients({
      tenantId,
      patientIds: patientId ? [patientId] : [],
      practitionerIds: job.data.practitionerId ? [String(job.data.practitionerId)] : [],
      excludeActor: false,
    });

    for (const recipientId of recipients) {
      await this.notificationsService.createStructuredNotification({
        tenantId,
        recipientId,
        channel: 'in_app',
        category: 'appointments',
        type: 'clinic.appointment.reminder',
        title: `Appointment Reminder: ${appointmentNumber}`,
        body: `Scheduled consultation (${appointmentNumber}) for patient ${patientId || 'patient'} at ${startTime || 'upcoming slot'}.`,
        priority: 'normal',
        sourceModule: 'appointments',
        entityType: 'appointment',
        entityId: appointmentId,
        entityReference: appointmentNumber,
        idempotencyKey: `clinic.appointment.reminder:${appointmentId}`,
        actionMetadata: {
          primaryAction: {
            label: 'View Appointments',
            route: '/receptionist-appointments',
            requiredPermissions: ['clinic:appointments:read'],
          },
        },
        metadata: { appointmentId, appointmentNumber, patientId, startTime },
      });
    }
  }

  private async processFollowUpReminderJob(job: QueuedJob<Record<string, unknown>>): Promise<void> {
    const tenantId = String(job.data.tenantId || job.tenantId || 'system');
    const followUpId = String(job.data.followUpId || '');
    const targetDate = String(job.data.targetDate || 'upcoming date');

    const recipients = await this.recipientResolver.resolveRecipients({
      tenantId,
      roleCodesOrIds: ['role_doctor', 'role_receptionist'],
      excludeActor: false,
    });

    for (const recipientId of recipients) {
      await this.notificationsService.createStructuredNotification({
        tenantId,
        recipientId,
        channel: 'in_app',
        category: 'clinical',
        type: 'clinic.followup.due_reminder',
        title: `Follow-Up Recall Scheduled (${targetDate})`,
        body: `Post-consultation follow-up recall (${followUpId}) scheduled for ${targetDate}.`,
        priority: 'normal',
        sourceModule: 'follow-up',
        entityType: 'follow_up',
        entityId: followUpId,
        entityReference: targetDate,
        idempotencyKey: `clinic.followup.due_reminder:${followUpId}`,
        actionMetadata: {
          primaryAction: {
            label: 'Open Appointments',
            route: '/doctors-appointments',
            requiredPermissions: ['clinic:appointments:read'],
          },
        },
        metadata: { followUpId, targetDate },
      });
    }
  }

  private async processMidnightQueueResetJob(job: QueuedJob<Record<string, unknown>>): Promise<void> {
    const tenantId = String(job.data.tenantId || job.tenantId || 'system');
    let expiredCount = 0;
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query(
        `UPDATE cln_queue_entries
         SET status = 'SKIPPED', updated_at = NOW()
         WHERE tenant_id = $1 AND status IN ('WAITING', 'CALLED') AND DATE(check_in_time) < CURRENT_DATE`,
        [tenantId],
        tenantId,
      );
      expiredCount = res.rowCount ?? 0;
    }
    if (expiredCount > 0) {
      const admins = await this.recipientResolver.resolveRecipients({
        tenantId,
        roleCodesOrIds: ['role_org_admin', 'role_receptionist'],
        excludeActor: false,
      });
      for (const recipientId of admins) {
        await this.notificationsService.createStructuredNotification({
          tenantId,
          recipientId,
          channel: 'in_app',
          category: 'system',
          type: 'clinic.queue.midnight_reset',
          title: 'Daily Queue Reset Completed',
          body: `Archived ${expiredCount} unserved queue token(s) from prior day rollover.`,
          priority: 'low',
          sourceModule: 'queue',
          idempotencyKey: `clinic.queue.midnight_reset:${new Date().toISOString().slice(0, 10)}`,
          actionMetadata: {
            primaryAction: { label: 'Open Live Queue', route: '/receptionist-queue-live' },
          },
          metadata: { expiredCount },
        });
      }
    }
  }

  private async processAsyncChannelDispatchJob(job: QueuedJob<Record<string, unknown>>): Promise<void> {
    const tenantId = String(job.data.tenantId || job.tenantId || 'system');
    await this.omnichannel.dispatch(tenantId, {
      recipientUserId: String(job.data.recipientUserId || ''),
      notificationId: job.data.notificationId ? String(job.data.notificationId) : undefined,
      branchId: job.data.branchId ? String(job.data.branchId) : undefined,
      category: String(job.data.category || 'system'),
      title: String(job.data.title || 'Elovira Notification'),
      message: String(job.data.message || ''),
      channelPriority: (job.data.channelPriority as OmniChannel[]) || ['EMAIL'],
      metadata: (job.data.metadata as Record<string, unknown>) || {},
    });
  }

  private async processRetentionCleanupJob(job: QueuedJob<Record<string, unknown>>): Promise<void> {
    const tenantId = String(job.data.tenantId || job.tenantId || 'system');
    const result = await this.rulesService.runRetentionCleanup(tenantId);
    this.logger.log(`[NotificationSubscriber] Retention cleanup purged ${result.purgedCount} rows for tenant '${tenantId}'`);
  }
}
