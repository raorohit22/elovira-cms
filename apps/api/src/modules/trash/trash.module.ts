/**
 * @fileoverview Entity Lifecycle, Soft Deletes & Trash Module (Module 32)
 * @module modules/trash/trash.module
 * @description
 * Bundles soft delete preservation, trash bin inspection, and purge cleanup services.
 */

import { Module } from '@nestjs/common';
import { TrashService } from './trash.service';
import { TrashController } from './trash.controller';

@Module({
  controllers: [TrashController],
  providers: [TrashService],
  exports: [TrashService],
})
export class TrashModule {}
