/**
 * @fileoverview Localization, Internationalization & Currency Module (Module 20)
 * @module modules/localization/localization.module
 * @description
 * Bundles multi-tenant localization dictionaries, translation resolution,
 * locale formatting, and currency conversion operations.
 */

import { Module } from '@nestjs/common';
import { LocalizationService } from './localization.service';
import { LocalizationController } from './localization.controller';

@Module({
  controllers: [LocalizationController],
  providers: [LocalizationService],
  exports: [LocalizationService],
})
export class LocalizationModule {}
