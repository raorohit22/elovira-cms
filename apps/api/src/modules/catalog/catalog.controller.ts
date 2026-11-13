/**
 * @fileoverview REST API Controller for Catalog Master Module (Wave 1.1)
 * @module modules/catalog/catalog.controller
 */

import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { CreateItemDto } from './dtos/create-item.dto';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { CreateUomDto } from './dtos/create-uom.dto';
import { CreateUomConversionDto } from './dtos/create-uom-conversion.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/catalog')
@UseGuards(RbacGuard)
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post('uoms')
  @RequirePermissions('catalog:write')
  async createUom(@Body() dto: CreateUomDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.catalogService.createUom(tenantId, dto);
  }

  @Get('uoms')
  @RequirePermissions('catalog:read')
  async listUoms() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.catalogService.listUoms(tenantId);
  }

  @Post('uoms/conversions')
  @RequirePermissions('catalog:write')
  async createUomConversion(@Body() dto: CreateUomConversionDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.catalogService.createUomConversion(tenantId, dto);
  }

  @Get('uoms/convert')
  @RequirePermissions('catalog:read')
  async convertQuantity(
    @Query('fromUomId') fromUomId: string,
    @Query('toUomId') toUomId: string,
    @Query('qty') qty: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const parsedQty = parseFloat(qty) || 0;
    const converted = await this.catalogService.convertQuantity(tenantId, fromUomId, toUomId, parsedQty);
    return { fromUomId, toUomId, originalQty: parsedQty, convertedQty: converted };
  }

  @Post('categories')
  @RequirePermissions('catalog:write')
  async createCategory(@Body() dto: CreateCategoryDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.catalogService.createCategory(tenantId, dto);
  }

  @Get('categories')
  @RequirePermissions('catalog:read')
  async listCategories() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.catalogService.listCategories(tenantId);
  }

  @Post('items')
  @RequirePermissions('catalog:write')
  async createItem(@Body() dto: CreateItemDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.catalogService.createItem(tenantId, dto);
  }

  @Get('items')
  @RequirePermissions('catalog:read')
  async listItems(@Query('status') status?: string, @Query('categoryId') categoryId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.catalogService.listItems(tenantId, { status, categoryId });
  }

  @Get('items/:idOrCode')
  @RequirePermissions('catalog:read')
  async getItem(@Param('idOrCode') idOrCode: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.catalogService.getItem(tenantId, idOrCode);
  }
}
