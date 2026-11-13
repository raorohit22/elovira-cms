/**
 * @fileoverview Scheduling & Auto-Repeat Recurring Engine Module (Module 19)
 * @module modules/scheduling/scheduling.module
 */

import { Module } from '@nestjs/common';
import { SchedulingService } from './scheduling.service';
import { SchedulingController } from './scheduling.controller';
import { AutoRepeatService } from './auto-repeat/auto-repeat.service';
import { AutoRepeatController } from './auto-repeat/auto-repeat.controller';

@Module({
  controllers: [SchedulingController, AutoRepeatController],
  providers: [SchedulingService, AutoRepeatService],
  exports: [SchedulingService, AutoRepeatService],
})
export class SchedulingModule {}
