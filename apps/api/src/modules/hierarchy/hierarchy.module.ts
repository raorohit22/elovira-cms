/**
 * @fileoverview Hierarchy and Organizational Trees Module
 * @module modules/hierarchy/hierarchy.module
 */

import { Module } from '@nestjs/common';
import { NestedSetService } from './nested-set.service';
import { HierarchyController } from './hierarchy.controller';

@Module({
  controllers: [HierarchyController],
  providers: [NestedSetService],
  exports: [NestedSetService],
})
export class HierarchyModule {}
