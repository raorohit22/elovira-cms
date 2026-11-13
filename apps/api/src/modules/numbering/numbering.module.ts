/**
 * @fileoverview Sequential Numbering & Naming Series Module (Module 26)
 * @module modules/numbering/numbering.module
 * @description
 * Bundles atomic sequence generator services and series controllers.
 */

import { Module } from '@nestjs/common';
import { NumberingService } from './numbering.service';
import { NumberingController } from './numbering.controller';

@Module({
  controllers: [NumberingController],
  providers: [NumberingService],
  exports: [NumberingService],
})
export class NumberingModule {}
