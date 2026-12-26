/**
 * @fileoverview Master Data Management (MDM) & Reference Data Controller (Module 22)
 * @module modules/reference-data/reference-data.controller
 */

import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequireAnyPermission, RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { CreateReferenceItemDto } from './dtos/create-item.dto';
import { CreateReferenceTableDto } from './dtos/create-table.dto';
import { ReferenceDataService } from './reference-data.service';
import type { ReferenceLifecycleStatus } from './reference-data.types';

@ApiTags('Master Data Management (Reference Data)')
@ApiBearerAuth()
@Controller('reference-data')
export class ReferenceDataController {
  constructor(private readonly refDataService: ReferenceDataService) {}

  @Post('tables')
  @RequirePermissions('reference-data:write')
  @ApiOperation({ summary: 'Register a new master reference table schema' })
  async createTable(@Body() dto: CreateReferenceTableDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.refDataService.createTable(tenantId, dto);
  }

  @Get('tables')
  @RequireAnyPermission('reference-data:read', 'masters.registry.read')
  @ApiOperation({ summary: 'List all tenant and platform-shared master reference tables' })
  async listTables() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.refDataService.listTables(tenantId);
  }

  @Post('tables/:tableCode/items')
  @RequirePermissions('reference-data:write')
  @ApiOperation({ summary: 'Add or update a master dictionary lookup item' })
  async upsertItem(@Param('tableCode') tableCode: string, @Body() dto: CreateReferenceItemDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.refDataService.upsertItem(tenantId, tableCode, dto);
  }

  @Get('tables/:tableCode/items')
  @RequireAnyPermission('reference-data:read', 'masters.registry.read')
  @ApiOperation({ summary: 'List items in a specific master reference table' })
  async getItems(
    @Param('tableCode') tableCode: string,
    @Query('activeOnly') activeOnly?: string,
    @Query('parentCode') parentCode?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.refDataService.getItems(tenantId, tableCode, activeOnly === 'true', parentCode);
  }

  @Get('tables/:tableCode/items/:itemCode')
  @RequireAnyPermission('reference-data:read', 'masters.registry.read')
  @ApiOperation({ summary: 'Retrieve a specific reference lookup item by code or ID' })
  async getItem(@Param('tableCode') tableCode: string, @Param('itemCode') itemCode: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.refDataService.getItem(tenantId, tableCode, itemCode);
  }

  @Patch('tables/:tableCode/items/:idOrCode')
  @RequirePermissions('reference-data:write')
  @ApiOperation({ summary: 'Update a reference lookup item' })
  async updateItem(
    @Param('tableCode') tableCode: string,
    @Param('idOrCode') idOrCode: string,
    @Body() dto: Partial<CreateReferenceItemDto>,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.refDataService.updateItem(tenantId, tableCode, idOrCode, dto);
  }

  @Patch('tables/:tableCode/items/:idOrCode/status')
  @RequirePermissions('reference-data:write')
  @ApiOperation({ summary: 'Activate, deactivate, or archive a reference lookup item' })
  async updateItemStatus(
    @Param('tableCode') tableCode: string,
    @Param('idOrCode') idOrCode: string,
    @Body('status') status: ReferenceLifecycleStatus,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.refDataService.setItemStatus(tenantId, tableCode, idOrCode, status);
  }

  @Delete('tables/:tableCode/items/:idOrCode')
  @RequirePermissions('reference-data:write')
  @ApiOperation({ summary: 'Delete an unreferenced reference lookup item' })
  async deleteItem(@Param('tableCode') tableCode: string, @Param('idOrCode') idOrCode: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.refDataService.deleteItem(tenantId, tableCode, idOrCode);
  }
}
