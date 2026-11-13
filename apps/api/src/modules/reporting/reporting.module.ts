/**
 * @fileoverview Reporting & Prepared Query Offloading Module (Module 24)
 * @module modules/reporting/reporting.module
 */

import { Module } from '@nestjs/common';
import { ReportingService } from './reporting.service';
import { ReportingController } from './reporting.controller';
import { PreparedReportsService } from './services/prepared-reports.service';
import { PreparedReportsController } from './controllers/prepared-reports.controller';

@Module({
  controllers: [ReportingController, PreparedReportsController],
  providers: [ReportingService, PreparedReportsService],
  exports: [ReportingService, PreparedReportsService],
})
export class ReportingModule {}
