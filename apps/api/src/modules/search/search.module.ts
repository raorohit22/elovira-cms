/**
 * @fileoverview Search, Indexing & Global Command Center Module (Module 18)
 * @module modules/search/search.module
 */

import { Module } from '@nestjs/common';
import { GlobalSearchService } from './global-search.service';
import { CommandRegistryService } from './command-registry.service';
import { AdminSearchProvider } from './providers/search-admin.provider';
import { ClinicalSearchProvider } from './providers/search-clinical.provider';
import { ClinicalRecordsSearchProvider } from './providers/search-clinical-records.provider';
import { DiagnosticsPharmacySearchProvider } from './providers/search-diagnostics-pharmacy.provider';
import { DirectorySearchProvider } from './providers/search-directory.provider';
import { ExtendedOpsSearchProvider } from './providers/search-extended-ops.provider';
import { FinanceSearchProvider } from './providers/search-finance.provider';
import { OperationsCommsSearchProvider } from './providers/search-operations-comms.provider';
import { ProcurementHrmSearchProvider } from './providers/search-procurement-hrm.provider';
import { SchedulingSearchProvider } from './providers/search-scheduling.provider';
import { CommandPreferencesRepository } from './repositories/command-preferences.repository';
import { SearchHistoryRepository } from './repositories/search-history.repository';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { UniversalLookupService } from './universal-lookup.service';

@Module({
  controllers: [SearchController],
  providers: [
    SearchService,
    SearchHistoryRepository,
    CommandPreferencesRepository,
    DirectorySearchProvider,
    SchedulingSearchProvider,
    ClinicalSearchProvider,
    ClinicalRecordsSearchProvider,
    DiagnosticsPharmacySearchProvider,
    FinanceSearchProvider,
    ExtendedOpsSearchProvider,
    ProcurementHrmSearchProvider,
    AdminSearchProvider,
    OperationsCommsSearchProvider,
    UniversalLookupService,
    CommandRegistryService,
    GlobalSearchService,
  ],
  exports: [SearchService, GlobalSearchService, UniversalLookupService, CommandRegistryService],
})
export class SearchModule {}
