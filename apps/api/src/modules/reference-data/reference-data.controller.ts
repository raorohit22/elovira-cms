/**
 * @fileoverview Master Data Management (MDM) & Reference Data Controller (Module 22)
 * @module modules/reference-data/reference-data.controller
 * @description
 * RESTful interface for managing reference data catalogs, lookup codes, and taxonomies.
 */

import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { ReferenceDataService } from './reference-data.service';
import { CreateReferenceTableDto } from './dtos/create-table.dto';
import { CreateReferenceItemDto } from './dtos/create-item.dto';

@ApiTags('Reference Data')
@ApiBearerAuth()
@Controller('reference-data')
export class ReferenceDataController {
  constructor(private readonly referenceDataService: ReferenceDataService) {}

  @Post('tables')
  @RequirePermissions('reference-data:write')
  @ApiOperation({ summary: 'Create a new reference data table' })
  async createTable(@Body() dto: CreateReferenceTableDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.referenceDataService.createTable(tenantId, dto);
  }

  @Get('tables')
  @RequirePermissions('reference-data:read')
  @ApiOperation({ summary: 'List all reference tables' })
  async listTables() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.referenceDataService.listTables(tenantId);
  }

  @Post('tables/:tableCode/items')
  @RequirePermissions('reference-data:write')
  @ApiOperation({ summary: 'Upsert a lookup item in a reference table' })
  async upsertItem(
    @Param('tableCode') tableCode: string,
    @Body() dto: CreateReferenceItemDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.referenceDataService.upsertItem(tenantId, tableCode, dto);
  }

  @Get('tables/:tableCode/items')
  @RequirePermissions('reference-data:read')
  @ApiOperation({ summary: 'Get all lookup items in a reference table' })
  async getItems(
    @Param('tableCode') tableCode: string,
    @Query('activeOnly') activeOnly?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const isActiveOnly = activeOnly !== 'false';
    return this.referenceDataService.getItems(tenantId, tableCode, isActiveOnly);
  }

  @Get('tables/:tableCode/items/:itemCode')
  @RequirePermissions('reference-data:read')
  @ApiOperation({ summary: 'Get a specific lookup item by code' })
  async getItem(
    @Param('tableCode') tableCode: string,
    @Param('itemCode') itemCode: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.referenceDataService.getItem(tenantId, tableCode, itemCode);
  }
}
