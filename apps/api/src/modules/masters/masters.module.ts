/**
 * @fileoverview Centralized Enterprise Master Data Management (MDM) Module
 * @module modules/masters/masters.module
 */

import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { DataExchangeModule } from '../data-exchange/data-exchange.module';
import { ReferenceDataModule } from '../reference-data/reference-data.module';
import { MastersController } from './masters.controller';
import { MastersExchangeService } from './masters-exchange.service';
import { MastersService } from './masters.service';
import { ClinicalCatalogMastersRepository } from './providers/clinical-catalog-masters.repository';
import { FinancialServiceMastersRepository } from './providers/financial-service-masters.repository';
import { MastersCountsAndGuardsRepository } from './providers/masters-counts-and-guards.repository';

@Module({
  imports: [ReferenceDataModule, DataExchangeModule, AuditModule],
  controllers: [MastersController],
  providers: [
    MastersCountsAndGuardsRepository,
    ClinicalCatalogMastersRepository,
    FinancialServiceMastersRepository,
    MastersService,
    MastersExchangeService,
  ],
  exports: [
    MastersService,
    MastersExchangeService,
    MastersCountsAndGuardsRepository,
    ClinicalCatalogMastersRepository,
    FinancialServiceMastersRepository,
  ],
})
export class MastersModule {}
