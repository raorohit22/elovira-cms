/**
 * @fileoverview Import, Export & Bulk Data Operations Controller (Module 23)
 * @module modules/data-exchange/data-exchange.controller
 * @description
 * Exposes RESTful endpoints for starting bulk import tasks, posting chunk batches,
 * polling import progress, and exporting datasets to CSV / JSON formats.
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { DataExchangeService } from './data-exchange.service';
import { StartImportDto } from './dtos/start-import.dto';
import { ProcessChunkDto } from './dtos/process-chunk.dto';

@ApiTags('Data Exchange')
@ApiBearerAuth()
@Controller('data-exchange')
export class DataExchangeController {
  constructor(private readonly dataExchangeService: DataExchangeService) {}

  @Post('import/jobs')
  @RequirePermissions('data-exchange:write')
  @ApiOperation({ summary: 'Initiate a new bulk data import job' })
  async startImportJob(@Body() dto: StartImportDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dataExchangeService.startImportJob(tenantId, dto);
  }

  @Post('import/jobs/:id/chunk')
  @RequirePermissions('data-exchange:write')
  @ApiOperation({ summary: 'Submit a batch chunk of rows to an import job' })
  async processChunk(
    @Param('id') id: string,
    @Body() dto: ProcessChunkDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dataExchangeService.processChunk(tenantId, id, dto.rows);
  }

  @Get('import/jobs/:id')
  @RequirePermissions('data-exchange:read')
  @ApiOperation({ summary: 'Get status and validation error log of an import job' })
  async getJobStatus(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.dataExchangeService.getJobStatus(tenantId, id);
  }
}
