/**
 * @fileoverview Enterprise Notification, Preferences, Governance & Omnichannel Module (Module 12)
 * @module modules/notifications/notifications.module
 */

import { Module } from '@nestjs/common';
import { OmnichannelController } from './controllers/omnichannel.controller';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { NotificationGovernanceRepository } from './repositories/notification-governance.repository';
import { NotificationsInboxRepository } from './repositories/notifications-inbox.repository';
import { NotificationPreferencesService } from './services/notification-preferences.service';
import { NotificationRecipientResolverService } from './services/notification-recipient-resolver.service';
import { NotificationRulesService } from './services/notification-rules.service';
import { OmnichannelDispatcherService } from './services/omnichannel-dispatcher.service';

@Module({
  controllers: [NotificationsController, OmnichannelController],
  providers: [
    NotificationsInboxRepository,
    NotificationGovernanceRepository,
    NotificationRecipientResolverService,
    OmnichannelDispatcherService,
    NotificationPreferencesService,
    NotificationRulesService,
    NotificationsService,
  ],
  exports: [
    NotificationsInboxRepository,
    NotificationGovernanceRepository,
    NotificationRecipientResolverService,
    OmnichannelDispatcherService,
    NotificationPreferencesService,
    NotificationRulesService,
    NotificationsService,
  ],
})
export class NotificationsModule {}
