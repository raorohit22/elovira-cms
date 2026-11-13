/**
 * @fileoverview Collaboration & Real-Time Record Locking Module (Module 36)
 * @module modules/collaboration/collaboration.module
 */

import { Module } from '@nestjs/common';
import { CollaborationService } from './collaboration.service';
import { CollaborationController } from './collaboration.controller';
import { RecordLockService } from './services/record-lock.service';
import { RecordLockController } from './controllers/record-lock.controller';

@Module({
  controllers: [CollaborationController, RecordLockController],
  providers: [CollaborationService, RecordLockService],
  exports: [CollaborationService, RecordLockService],
})
export class CollaborationModule {}
