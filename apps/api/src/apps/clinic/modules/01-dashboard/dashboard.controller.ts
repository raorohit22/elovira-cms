import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { DashboardService } from './dashboard.service';

@ApiTags('Clinic: 01. Dashboard')
@ApiBearerAuth()
@Controller('clinic/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @RequirePermissions('clinic:dashboard:read')
  @ApiOperation({ summary: 'Get clinic operational and financial KPI metrics' })
  @ApiResponse({ status: 200, description: 'Dashboard metrics retrieved successfully' })
  async getMetrics() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getMetrics(tenantId);
  }

  @Get('admin')
  @RequirePermissions('clinic:dashboard:read')
  @ApiOperation({ summary: 'Get comprehensive Admin Dashboard telemetry across all clinical widgets' })
  async getAdminTelemetry() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getAdminTelemetry(tenantId);
  }

  @Get('stats')
  @RequirePermissions('clinic:dashboard:read')
  @ApiOperation({ summary: 'Alias for Admin Dashboard KPI statistics and sparklines' })
  async getStats() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getAdminTelemetry(tenantId);
  }

  @Get('receptionist')
  @RequirePermissions('clinic:dashboard:read')
  @ApiOperation({ summary: 'Get front-desk receptionist telemetry, queue, and payment split' })
  async getReceptionistTelemetry() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getReceptionistTelemetry(tenantId);
  }

  @Get('nurse')
  @RequirePermissions('clinic:dashboard:read')
  @ApiOperation({ summary: 'Get nursing triage telemetry, critical vitals alerts, and med schedules' })
  async getNurseTelemetry() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getNurseTelemetry(tenantId);
  }

  @Get('pharmacist')
  @RequirePermissions('clinic:dashboard:read')
  @ApiOperation({ summary: 'Get pharmacy inventory, pending Rx queue, low stock, and expiry alerts' })
  async getPharmacistTelemetry() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getPharmacistTelemetry(tenantId);
  }
}
