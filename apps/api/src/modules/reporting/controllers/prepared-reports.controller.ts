/**
 * @fileoverview Prepared Reports Controller
 * @module modules/reporting/controllers/prepared-reports.controller
 */

import { Controller, Post, Get, Body, Param, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PreparedReportsService } from '../services/prepared-reports.service';
import { RequestPreparedReportDto } from '../dto/prepared-report.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Prepared Reports & Query Offloading')
@ApiBearerAuth()
@Controller('reporting/prepared')
export class PreparedReportsController {
  constructor(private readonly preparedService: PreparedReportsService) {}

  @Post()
  @RequirePermissions('reporting:read')
  @ApiOperation({ summary: 'Request asynchronous execution of a heavy analytical report' })
  requestReport(
    @CurrentTenant() tenantId: string,
    @Req() req: { user?: { sub: string } },
    @Body() dto: RequestPreparedReportDto,
  ) {
    const userId = req.user?.sub || 'usr_reporter';
    return this.preparedService.requestReport(tenantId, userId, dto.reportName, dto.filters);
  }

  @Get(':id')
  @RequirePermissions('reporting:read')
  @ApiOperation({ summary: 'Check status and download snapshot link for prepared report' })
  getReport(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.preparedService.getReport(tenantId, id);
  }
}
