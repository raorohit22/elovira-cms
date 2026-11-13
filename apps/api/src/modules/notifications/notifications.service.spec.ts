/**
 * @fileoverview Unit Test Suite for NotificationsService (Module 12)
 * @module modules/notifications/notifications.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from './notifications.service';

describe('NotificationsService (Module 12)', () => {
  let service: NotificationsService;
  const tenantId = 'tenant_enterprise_01';
  const recipientId = 'usr_employee101';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationsService],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Template Management & Interpolation', () => {
    it('should create template and dispatch notification with variable interpolation', async () => {
      await service.createTemplate(
        {
          name: 'invoice_ready',
          channel: 'email',
          subjectTemplate: 'Invoice #{{invNumber}} Ready for Payment',
          bodyTemplate: 'Dear {{customerName}}, your total balance is {{amount}}.',
          variables: ['invNumber', 'customerName', 'amount'],
        },
        tenantId,
      );

      const notif = await service.sendNotification(
        {
          recipientId,
          templateName: 'invoice_ready',
          variables: {
            invNumber: 'INV-9042',
            customerName: 'Acme Logistics',
            amount: '$5,400.00',
          },
        },
        tenantId,
      );

      expect(notif.id).toMatch(/^notif_/);
      expect(notif.title).toBe('Invoice #INV-9042 Ready for Payment');
      expect(notif.body).toBe('Dear Acme Logistics, your total balance is $5,400.00.');
      expect(notif.isRead).toBe(false);
    });
  });

  describe('User Inbox & Read Tracking', () => {
    it('should track unread and mark notifications as read', async () => {
      const notif1 = await service.sendNotification(
        { recipientId, title: 'Alert 1', body: 'System update scheduled' },
        tenantId,
      );
      await service.sendNotification(
        { recipientId, title: 'Alert 2', body: 'Backup completed' },
        tenantId,
      );

      const unreadList = await service.listUserNotifications(recipientId, tenantId, true);
      expect(unreadList).toHaveLength(2);

      // Mark first as read
      const updated = await service.markAsRead(notif1.id, recipientId, tenantId);
      expect(updated.isRead).toBe(true);

      const unreadAfter = await service.listUserNotifications(recipientId, tenantId, true);
      expect(unreadAfter).toHaveLength(1);

      // Mark all as read
      await service.markAllAsRead(recipientId, tenantId);
      const unreadFinal = await service.listUserNotifications(recipientId, tenantId, true);
      expect(unreadFinal).toHaveLength(0);
    });
  });
});
