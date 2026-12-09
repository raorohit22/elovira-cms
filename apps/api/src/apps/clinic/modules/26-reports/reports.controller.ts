import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { ReportExportFormat, ReportExportService, ReportExportType } from './report-export.service';
import { ReportsService } from './reports.service';

@ApiTags('Clinic: 26. Reports & Operational Analytics')
@ApiBearerAuth()
@Controller(['clinic/reports', 'reports'])
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly exportService: ReportExportService,
  ) {}

  @Get('analytics')
  @RequirePermissions('clinic:reports:read')
  @ApiOperation({ summary: 'Generate clinic operational analytics and utilization reports' })
  async getReports() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportsService.getReports(tenantId);
  }

  @Get('appointments')
  @RequirePermissions('clinic:reports:read')
  @ApiOperation({ summary: 'Get comprehensive clinic appointment reports & KPIs' })
  async getAppointmentReport() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportsService.getAppointmentReport(tenantId);
  }

  @Get('patients')
  @RequirePermissions('clinic:reports:read')
  @ApiOperation({ summary: 'Get clinic patient demographic analysis & KPIs' })
  async getPatientReport() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportsService.getPatientReport(tenantId);
  }

  @Get('export')
  @RequirePermissions('clinic:reports:read')
  @ApiOperation({ summary: 'Download real CSV, XLSX, or PDF report exports' })
  async exportReport(
    @Query('type') type: ReportExportType = 'profit-loss',
    @Query('format') format: ReportExportFormat = 'csv',
    @Query('year') year: string = '2026',
    @Res() res: Response,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const result = await this.exportService.generateExport(tenantId, type, format, year);
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(result.buffer);
  }
}
