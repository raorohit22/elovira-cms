import { Body, Controller, Delete, Get, Put, Query, Req, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { DashboardViewId } from '@elovira/contracts';
import { RequestContext } from '../../../../common/context/request-context';
import {
  RequirePermissions,
  SelfService,
} from '../../../../common/decorators/require-permissions.decorator';
import { AuthenticatedUser } from '../../../../common/types/auth.types';
import type { SaveDashboardPreferencesDto } from './dashboard.dto';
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
  @RequirePermissions('clinic:appointments:read')
  @ApiOperation({ summary: 'Get front-desk receptionist telemetry, queue, and payment split' })
  async getReceptionistTelemetry() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getReceptionistTelemetry(tenantId);
  }

  @Get('nurse')
  @RequirePermissions('clinic:vitals:read')
  @ApiOperation({ summary: 'Get nursing triage telemetry, critical vitals alerts, and med schedules' })
  async getNurseTelemetry() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getNurseTelemetry(tenantId);
  }

  @Get('pharmacist')
  @RequirePermissions('clinic:pharmacy:read')
  @ApiOperation({ summary: 'Get pharmacy inventory, pending Rx queue, low stock, and expiry alerts' })
  async getPharmacistTelemetry() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getPharmacistTelemetry(tenantId);
  }

  @Get('unified')
  @SelfService()
  @ApiOperation({ summary: 'Get permission-scoped unified enterprise dashboard telemetry' })
  async getUnifiedDashboard(
    @Req() req: { user?: AuthenticatedUser },
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('branchId') branchId?: string,
    @Query('departmentId') departmentId?: string,
    @Query('view') view?: DashboardViewId,
    @Query('section') section?: string,
  ) {
    const user = this.resolveCaller(req);
    return this.dashboardService.getUnifiedTelemetry(user, {
      from,
      to,
      branchId,
      departmentId,
      view,
      section,
    });
  }

  @Get('preferences')
  @SelfService()
  @ApiOperation({ summary: 'Get user dashboard layout and filter preferences' })
  async getPreferences(
    @Req() req: { user?: AuthenticatedUser },
    @Query('view') view?: string,
  ) {
    const user = this.resolveCaller(req);
    return this.dashboardService.getPreferences(user, view);
  }

  @Put('preferences')
  @SelfService()
  @ApiOperation({ summary: 'Save personalized dashboard layout and default filters' })
  async savePreferences(
    @Req() req: { user?: AuthenticatedUser },
    @Body() body: SaveDashboardPreferencesDto,
  ) {
    const user = this.resolveCaller(req);
    return this.dashboardService.savePreferences(user, body);
  }

  @Delete('preferences')
  @SelfService()
  @ApiOperation({ summary: 'Reset personalized dashboard layout to role default' })
  async resetPreferences(
    @Req() req: { user?: AuthenticatedUser },
    @Query('view') view?: string,
  ) {
    const user = this.resolveCaller(req);
    return this.dashboardService.resetPreferences(user, view);
  }

  private resolveCaller(req: { user?: AuthenticatedUser }): AuthenticatedUser {
    const user = RequestContext.getUser() || req?.user;
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }
    return user;
  }
}
