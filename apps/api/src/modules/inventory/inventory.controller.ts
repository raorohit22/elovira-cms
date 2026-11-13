/**
 * @fileoverview REST API Controller for Inventory Module (Wave 1.2)
 * @module modules/inventory/inventory.controller
 */

import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateWarehouseDto } from './dtos/create-warehouse.dto';
import { CreateStockEntryDto } from './dtos/create-stock-entry.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/inventory')
@UseGuards(RbacGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('warehouses')
  @RequirePermissions('inventory:write')
  async createWarehouse(@Body() dto: CreateWarehouseDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.inventoryService.createWarehouse(tenantId, dto);
  }

  @Get('warehouses')
  @RequirePermissions('inventory:read')
  async listWarehouses() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.inventoryService.listWarehouses(tenantId);
  }

  @Post('stock-entries')
  @RequirePermissions('inventory:write')
  async postStockEntry(@Body() dto: CreateStockEntryDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.inventoryService.postStockEntry(tenantId, dto);
  }

  @Get('balance')
  @RequirePermissions('inventory:read')
  async getBalance(@Query('warehouseId') warehouseId: string, @Query('itemId') itemId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.inventoryService.getStockBalance(tenantId, warehouseId, itemId);
  }

  @Get('ledger')
  @RequirePermissions('inventory:read')
  async listLedger(@Query('warehouseId') warehouseId?: string, @Query('itemId') itemId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.inventoryService.listStockLedger(tenantId, { warehouseId, itemId });
  }
}
