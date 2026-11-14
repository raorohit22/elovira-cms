import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { ReportsService } from './reports.service';

@ApiTags('Clinic: 26. Reports & Operational Analytics')
@ApiBearerAuth()
@Controller(['clinic/reports', 'reports'])
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('analytics')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'Generate clinic operational analytics and utilization reports' })
  async getReports() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportsService.getReports(tenantId);
  }

  @Get('appointments')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'Get comprehensive clinic appointment reports & KPIs' })
  async getAppointmentReport() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportsService.getAppointmentReport(tenantId);
  }

  @Get('patients')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'Get clinic patient demographic analysis & KPIs' })
  async getPatientReport() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportsService.getPatientReport(tenantId);
  }
}
