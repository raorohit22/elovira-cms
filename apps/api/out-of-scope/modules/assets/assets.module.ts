/**
 * @fileoverview Fixed Assets Management Module
 * @module modules/assets/assets.module
 */

import { Module } from '@nestjs/common';
import { AssetsService } from './assets.service';
import { AssetsController } from './assets.controller';
import { AccountingModule } from '../accounting/accounting.module';
import { MaintenanceModule } from '../maintenance/maintenance.module';

@Module({
  imports: [AccountingModule, MaintenanceModule],
  controllers: [AssetsController],
  providers: [AssetsService],
  exports: [AssetsService],
})
export class AssetsModule {}
