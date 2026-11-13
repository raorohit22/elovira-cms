/**
 * @fileoverview Reporting, Analytics & Query Controller (Module 24)
 * @module modules/reporting/reporting.controller
 * @description
 * RESTful interface for designing report definitions and running statistical aggregations.
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { ReportingService } from './reporting.service';
import { CreateReportDto } from './dtos/create-report.dto';
import { ExecuteReportDto } from './dtos/execute-report.dto';

@ApiTags('Reporting')
@ApiBearerAuth()
@Controller('reporting')
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Post('reports')
  @RequirePermissions('reporting:write')
  @ApiOperation({ summary: 'Create an analytical report definition' })
  async createReport(@Body() dto: CreateReportDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportingService.createReport(tenantId, dto);
  }

  @Get('reports')
  @RequirePermissions('reporting:read')
  @ApiOperation({ summary: 'List all analytical reports for caller tenant' })
  async listReports() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportingService.listReports(tenantId);
  }

  @Post('reports/:id/execute')
  @RequirePermissions('reporting:read')
  @ApiOperation({ summary: 'Execute analytical aggregations on a dataset' })
  async executeReport(
    @Param('id') id: string,
    @Body() dto: ExecuteReportDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.reportingService.executeReport(tenantId, id, dto.dataset);
  }
}
