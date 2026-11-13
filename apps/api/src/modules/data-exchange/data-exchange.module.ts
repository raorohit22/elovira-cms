/**
 * @fileoverview Data Exchange & Bulk Import Dry-Run Module (Module 23)
 * @module modules/data-exchange/data-exchange.module
 */

import { Module } from '@nestjs/common';
import { DataExchangeService } from './data-exchange.service';
import { DataExchangeController } from './data-exchange.controller';
import { BulkImportValidatorService } from './services/bulk-import-validator.service';
import { BulkImportController } from './controllers/bulk-import.controller';

@Module({
  controllers: [DataExchangeController, BulkImportController],
  providers: [DataExchangeService, BulkImportValidatorService],
  exports: [DataExchangeService, BulkImportValidatorService],
})
export class DataExchangeModule {}
