/**
 * @fileoverview Enterprise Quality Management Module
 * @module modules/quality/quality.module
 */

import { Module } from '@nestjs/common';
import { QualityService } from './quality.service';
import { QualityController } from './quality.controller';

@Module({
  controllers: [QualityController],
  providers: [QualityService],
  exports: [QualityService],
})
export class QualityModule {}
