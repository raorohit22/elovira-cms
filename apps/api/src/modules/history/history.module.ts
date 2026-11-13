/**
 * @fileoverview Record History, Revision Comparison & Rollback Module (Module 35)
 * @module modules/history/history.module
 * @description
 * Bundles immutable point-in-time snapshot histories, field diffs, and rollback engines.
 */

import { Module } from '@nestjs/common';
import { HistoryService } from './history.service';
import { HistoryController } from './history.controller';

@Module({
  controllers: [HistoryController],
  providers: [HistoryService],
  exports: [HistoryService],
})
export class HistoryModule {}
