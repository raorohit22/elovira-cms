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
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'Get clinic operational and financial KPI metrics' })
  @ApiResponse({ status: 200, description: 'Dashboard metrics retrieved successfully' })
  async getMetrics() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dashboardService.getMetrics(tenantId);
  }
}
