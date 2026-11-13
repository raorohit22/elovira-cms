/**
 * @fileoverview Notification & Omnichannel Failover Dispatch Module (Module 12)
 * @module modules/notifications/notifications.module
 */

import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { OmnichannelDispatcherService } from './services/omnichannel-dispatcher.service';
import { OmnichannelController } from './controllers/omnichannel.controller';

@Module({
  controllers: [NotificationsController, OmnichannelController],
  providers: [NotificationsService, OmnichannelDispatcherService],
  exports: [NotificationsService, OmnichannelDispatcherService],
})
export class NotificationsModule {}
