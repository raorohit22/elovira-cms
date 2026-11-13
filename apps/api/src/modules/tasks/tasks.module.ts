/**
 * @fileoverview Task & Approval Management Module (Module 9)
 * @module modules/tasks/tasks.module
 */

import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';

@Module({
  controllers: [TasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
