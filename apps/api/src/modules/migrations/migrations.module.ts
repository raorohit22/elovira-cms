/**
 * @fileoverview Data Migration & Synchronization Module (Module 34)
 * @module modules/migrations/migrations.module
 * @description
 * Bundles versioned schema migration pipelines and external sync checkpoint tracking.
 */

import { Module } from '@nestjs/common';
import { MigrationsService } from './migrations.service';
import { MigrationsController } from './migrations.controller';

@Module({
  controllers: [MigrationsController],
  providers: [MigrationsService],
  exports: [MigrationsService],
})
export class MigrationsModule {}
