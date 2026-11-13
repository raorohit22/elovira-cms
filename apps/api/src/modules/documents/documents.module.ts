/**
 * @fileoverview Document Generation & Submittable Ledger Module (Module 25)
 * @module modules/documents/documents.module
 */

import { Module } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { DocumentsController } from './documents.controller';
import { LedgerService } from './ledger/ledger.service';
import { LedgerController } from './ledger/ledger.controller';

@Module({
  controllers: [DocumentsController, LedgerController],
  providers: [DocumentsService, LedgerService],
  exports: [DocumentsService, LedgerService],
})
export class DocumentsModule {}
