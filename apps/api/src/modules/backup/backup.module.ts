/**
 * @fileoverview Backup, Restore & Disaster Recovery Module (Module 30)
 * @module modules/backup/backup.module
 * @description
 * Bundles disaster recovery snapshot services, checksum auditing, and restore simulations.
 */

import { Module } from '@nestjs/common';
import { BackupService } from './backup.service';
import { BackupController } from './backup.controller';

@Module({
  controllers: [BackupController],
  providers: [BackupService],
  exports: [BackupService],
})
export class BackupModule {}
