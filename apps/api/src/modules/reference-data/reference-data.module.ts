/**
 * @fileoverview Master Data Management (MDM) & Reference Data Module (Module 22)
 * @module modules/reference-data/reference-data.module
 * @description
 * Bundles reference data table registries, lookup services, and taxonomies.
 */

import { Module } from '@nestjs/common';
import { ReferenceDataService } from './reference-data.service';
import { ReferenceDataController } from './reference-data.controller';

@Module({
  controllers: [ReferenceDataController],
  providers: [ReferenceDataService],
  exports: [ReferenceDataService],
})
export class ReferenceDataModule {}
