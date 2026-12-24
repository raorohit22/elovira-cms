/**
 * @fileoverview Comprehensive Verification Suite for Enterprise Notification Center (ELV-8 / ELV-25)
 * @module modules/notifications/__tests__/enterprise-notification-center.spec
 */

import { NotFoundException } from '@nestjs/common';
import { RequestContext } from '../../../common/context/request-context';
import { EventBusService } from '../../events/event-bus.service';
import { NotificationsService } from '../notifications.service';
import { NotificationRealtimeGateway } from '../gateways/notification-realtime.gateway';
import { NotificationGovernanceRepository } from '../repositories/notification-governance.repository';
import { NotificationsInboxRepository } from '../repositories/notifications-inbox.repository';
import { NotificationEventSubscriberService } from '../services/notification-event-subscriber.service';
import { NotificationPreferencesService } from '../services/notification-preferences.service';
import { NotificationRecipientResolverService } from '../services/notification-recipient-resolver.service';
import { NotificationRulesService } from '../services/notification-rules.service';
import { isTimestampWithinQuietHours } from '../services/notifications.mapper';
import { OmnichannelDispatcherService } from '../services/omnichannel-dispatcher.service';

describe('Enterprise Notification Center Architecture (ELV-1)', () => {
  let inboxRepo: NotificationsInboxRepository;
  let governanceRepo: NotificationGovernanceRepository;
  let resolver: NotificationRecipientResolverService;
  let omnichannel: OmnichannelDispatcherService;
  let preferences: NotificationPreferencesService;
  let rules: NotificationRulesService;
  let notifications: NotificationsService;
  let eventBus: EventBusService;
  let subscriber: NotificationEventSubscriberService;
  let gateway: NotificationRealtimeGateway;

  const tenantA = 'tenant_clinic_alpha';
  const tenantB = 'tenant_clinic_beta';
  const docUser = 'usr_doctor_01';
  const nurseUser = 'usr_nurse_01';

  beforeEach(() => {
    inboxRepo = new NotificationsInboxRepository();
    governanceRepo = new NotificationGovernanceRepository();
    resolver = new NotificationRecipientResolverService();
    omnichannel = new OmnichannelDispatcherService(undefined, undefined, inboxRepo, governanceRepo);
    preferences = new NotificationPreferencesService(governanceRepo, omnichannel);
    rules = new NotificationRulesService(governanceRepo, inboxRepo);
    notifications = new NotificationsService(undefined, inboxRepo, omnichannel);
    eventBus = new EventBusService();
    subscriber = new NotificationEventSubscriberService(
      notifications,
      rules,
      resolver,
      preferences,
      omnichannel,
      eventBus,
    );
    gateway = new NotificationRealtimeGateway(notifications);
    subscriber.onModuleInit();
    gateway.onModuleInit();
  });

  afterEach(() => {
    subscriber.onModuleDestroy();
    gateway.onModuleDestroy();
  });

  describe('Inbox Lifecycle, Filtering, Sorting & Soft Retention', () => {
    it('supports pagination, tabs, search, sorting, read/unread, archive, dismiss, and bulk actions', async () => {
      const n1 = await notifications.createStructuredNotification({
        tenantId: tenantA,
        recipientId: docUser,
        actorId: nurseUser,
        category: 'clinical',
        type: 'clinic.vitals.critical',
        title: 'Critical Vitals Alert',
        body: 'SpO2 dropped for PAT-1001',
        priority: 'critical',
        sourceModule: 'vitals',
        entityType: 'critical_alert',
        entityId: 'calrt_1',
        entityReference: 'PAT-1001',
      });
      const n2 = await notifications.createStructuredNotification({
        tenantId: tenantA,
        recipientId: docUser,
        category: 'communication',
        type: 'collaboration.mention.created',
        title: 'Mentioned on Encounter ENC-9',
        body: 'Please review follow-up lab note',
        priority: 'high',
        sourceModule: 'collaboration',
        actionMetadata: { isMention: true, mentionUserIds: [docUser] },
      });
      const n3 = await notifications.createStructuredNotification({
        tenantId: tenantA,
        recipientId: docUser,
        category: 'finance',
        type: 'clinic.invoice.paid',
        title: 'Invoice Paid INV-301',
        body: 'Settled in full',
        priority: 'normal',
        sourceModule: 'billing',
        entityReference: 'INV-301',
      });

      expect(n1).toBeTruthy();
      expect(n2).toBeTruthy();
      expect(n3).toBeTruthy();

      const summary = await notifications.getUnreadSummary(docUser, tenantA);
      expect(summary.total).toBe(3);
      expect(summary.unreadCount).toBe(3);
      expect(summary.mentionsUnreadCount).toBe(1);
      expect(summary.importantUnreadCount).toBe(2);

      // Priority sort places critical before high before normal
      const byPriority = await notifications.queryInbox(docUser, tenantA, {
        tab: 'all',
        sortBy: 'priority',
      });
      expect(byPriority.items.map((i) => i.priority)).toEqual(['critical', 'high', 'normal']);

      // Search matches entityReference
      const searchRes = await notifications.queryInbox(docUser, tenantA, { search: 'INV-301' });
      expect(searchRes.items).toHaveLength(1);
      expect(searchRes.items[0].id).toBe(n3!.id);

      // Mark read then mark unread
      await notifications.markAsRead(n1!.id, docUser, tenantA);
      let afterRead = await notifications.getUnreadSummary(docUser, tenantA);
      expect(afterRead.unreadCount).toBe(2);

      await notifications.markAsUnread(n1!.id, docUser, tenantA);
      afterRead = await notifications.getUnreadSummary(docUser, tenantA);
      expect(afterRead.unreadCount).toBe(3);

      // Archive preserves record under archived tab but removes from active feed
      await notifications.archiveNotification(n3!.id, docUser, tenantA);
      const activeFeed = await notifications.queryInbox(docUser, tenantA, { tab: 'all' });
      expect(activeFeed.items).toHaveLength(2);
      const archivedFeed = await notifications.queryInbox(docUser, tenantA, { tab: 'archived' });
      expect(archivedFeed.items).toHaveLength(1);
      expect(archivedFeed.items[0].id).toBe(n3!.id);

      // Bulk mark_read + soft dismiss
      const bulkRead = await notifications.bulkAction(docUser, tenantA, {
        ids: [n1!.id, n2!.id],
        action: 'mark_read',
      });
      expect(bulkRead.updatedCount).toBe(2);
      expect(bulkRead.summary.unreadCount).toBe(0);

      await notifications.deleteNotification(n2!.id, docUser, tenantA);
      await expect(notifications.getNotificationById(n2!.id, docUser, tenantA)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('enforces strict tenant and recipient ownership isolation', async () => {
      const created = await notifications.createStructuredNotification({
        tenantId: tenantA,
        recipientId: docUser,
        title: 'Tenant A Confidential',
        body: 'Visible only to docUser in tenantA',
      });
      expect(created).toBeTruthy();

      await expect(notifications.getNotificationById(created!.id, nurseUser, tenantA)).rejects.toThrow(
        NotFoundException,
      );
      await expect(notifications.getNotificationById(created!.id, docUser, tenantB)).rejects.toThrow(
        NotFoundException,
      );
      await expect(notifications.markAsRead(created!.id, docUser, tenantB)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('prevents duplicate notification creation when idempotencyKey collides', async () => {
      const key = resolver.buildIdempotencyKey('clinic.appointment.reminder', 'apt_999', 60);
      const first = await notifications.createStructuredNotification({
        tenantId: tenantA,
        recipientId: docUser,
        title: 'Reminder',
        body: 'First attempt',
        idempotencyKey: key,
      });
      const second = await notifications.createStructuredNotification({
        tenantId: tenantA,
        recipientId: docUser,
        title: 'Reminder',
        body: 'Duplicate attempt',
        idempotencyKey: key,
      });
      expect(first).toBeTruthy();
      expect(second).toBeNull();
    });
  });

  describe('Quiet Hours, Critical Escalation Bypass, Channels & PHI Minimization', () => {
    it('evaluates Quiet Hours accurately including overnight midnight windows', () => {
      const at2330 = new Date('2026-12-23T23:30:00.000Z');
      const at0630 = new Date('2026-12-24T06:30:00.000Z');
      const at1200 = new Date('2026-12-24T12:00:00.000Z');

      expect(isTimestampWithinQuietHours(at2330, '22:00', '07:00', 'UTC')).toBe(true);
      expect(isTimestampWithinQuietHours(at0630, '22:00', '07:00', 'UTC')).toBe(true);
      expect(isTimestampWithinQuietHours(at1200, '22:00', '07:00', 'UTC')).toBe(false);
    });

    it('never silences or delays critical clinical/security alerts and never reports fake push', async () => {
      await preferences.updateUserPreferences(tenantA, docUser, {
        quietHoursEnabled: true,
        quietHoursStart: '00:00',
        quietHoursEnd: '23:59',
        timezone: 'UTC',
        categories: [
          {
            category: 'clinical',
            inAppEnabled: false,
            emailEnabled: true,
            smsEnabled: false,
            whatsappEnabled: false,
            frequency: 'digest_daily',
          },
        ],
      });

      const criticalRes = await preferences.resolveEffectiveChannels({
        tenantId: tenantA,
        userId: docUser,
        category: 'clinical',
        priority: 'critical',
        requestedChannels: ['in_app', 'email', 'push'],
        ruleBypassDnd: true,
      });
      expect(criticalRes.channels).toContain('in_app');
      expect(criticalRes.channels).toContain('email');
      expect(criticalRes.channels).not.toContain('push');

      const normalRes = await preferences.resolveEffectiveChannels({
        tenantId: tenantA,
        userId: docUser,
        category: 'appointments',
        priority: 'normal',
        requestedChannels: ['in_app', 'email', 'sms'],
      });
      expect(normalRes.deferredByDnd).toBe(true);
      expect(normalRes.channels).toEqual(['in_app']);
    });

    it('masks email addresses and long diagnostic notes in notification previews', () => {
      const sanitized = resolver.sanitizePreview(
        'Patient john.doe@example.com reported acute symptoms ' + 'x'.repeat(220),
      );
      expect(sanitized).toContain('[redacted-email]');
      expect(sanitized).not.toContain('john.doe@example.com');
      expect(sanitized.length).toBeLessThanOrEqual(180);
    });

    it('does not deliver fake PUSH when infrastructure is wired', async () => {
      const dispatch = await omnichannel.dispatch(tenantA, {
        recipientUserId: docUser,
        category: 'clinical',
        title: 'Test Push Block',
        message: 'Should fail cleanly instead of faking delivery',
        channelPriority: ['PUSH'],
      });
      expect(dispatch.delivered).toBe(false);
      expect(dispatch.error).toContain('not configured');
    });
  });

  describe('EventBus Integration, Rule Toggles & Real-Time Ticket Security', () => {
    it('processes EventBus collaboration mentions and respects admin rule disablement', async () => {
      await RequestContext.run(
        {
          requestId: 'req_notif_1',
          correlationId: 'corr_notif_1',
          tenantId: tenantA,
          user: {
            id: nurseUser,
            email: 'nurse@elovira.dev',
            roles: ['role_nurse'],
            permissions: [],
            tenantId: tenantA,
          },
          timestamp: Date.now(),
        },
        () =>
          eventBus.publish(
            'collaboration.mention.created',
            {
              commentId: 'cmt_10',
              recordType: 'Encounter',
              recordId: 'enc_42',
              mentions: [docUser, nurseUser],
              preview: '@usr_doctor_01 please review encounter chart',
            },
            tenantA,
          ),
      );

      const docFeed = await notifications.queryInbox(docUser, tenantA, { tab: 'mentions' });
      expect(docFeed.items).toHaveLength(1);
      expect(docFeed.items[0].category).toBe('communication');
      expect(docFeed.items[0].actionMetadata?.isMention).toBe(true);

      // Actor is excluded from notifying themselves
      const nurseFeed = await notifications.queryInbox(nurseUser, tenantA, { tab: 'mentions' });
      expect(nurseFeed.items).toHaveLength(0);

      // Disabling rule stops future event generation cleanly
      await rules.updateRule(tenantA, 'collaboration.mention.created', { isEnabled: false });
      await eventBus.publish(
        'collaboration.mention.created',
        {
          commentId: 'cmt_11',
          recordType: 'Encounter',
          recordId: 'enc_43',
          mentions: [docUser],
          preview: 'Should be suppressed',
        },
        tenantA,
      );
      const afterDisabled = await notifications.queryInbox(docUser, tenantA, { tab: 'mentions' });
      expect(afterDisabled.items).toHaveLength(1);
    });

    it('mints single-use WebSocket tickets and rejects replay attempts', async () => {
      const issued = await gateway.issueConnectionTicket(
        {
          id: docUser,
          email: 'doctor@elovira.dev',
          tenantId: tenantA,
          roles: ['role_doctor'],
          permissions: ['clinic:doctor-portal:*'],
          sid: 'sid_ws_1',
        },
        tenantA,
        'branch_main',
      );
      expect(issued.ticket).toMatch(/^nws_/);
      expect(issued.wsPath).toBe('/ws/notifications');

      const firstUse = await gateway.consumeTicket(issued.ticket);
      expect(firstUse?.userId).toBe(docUser);
      expect(firstUse?.tenantId).toBe(tenantA);

      // Replay must be rejected
      const secondUse = await gateway.consumeTicket(issued.ticket);
      expect(secondUse).toBeNull();
      expect(await gateway.consumeTicket('nws_invalid')).toBeNull();
    });
  });
});
