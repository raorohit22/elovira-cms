/**
 * @fileoverview REST API Controller for Tax & Pricing Engine (Wave 2.1)
 * @module modules/pricing/pricing.controller
 */

import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { CreatePriceListDto } from './dtos/create-price-list.dto';
import { SetItemPriceDto } from './dtos/set-item-price.dto';
import { CreateTaxRuleDto } from './dtos/create-tax-rule.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/pricing')
@UseGuards(RbacGuard)
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Post('price-lists')
  @RequirePermissions('pricing:write')
  async createPriceList(@Body() dto: CreatePriceListDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pricingService.createPriceList(tenantId, dto);
  }

  @Get('price-lists')
  @RequirePermissions('pricing:read')
  async listPriceLists() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pricingService.listPriceLists(tenantId);
  }

  @Post('item-prices')
  @RequirePermissions('pricing:write')
  async setItemPrice(@Body() dto: SetItemPriceDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pricingService.setItemPrice(tenantId, dto);
  }

  @Post('tax-rules')
  @RequirePermissions('pricing:write')
  async createTaxRule(@Body() dto: CreateTaxRuleDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pricingService.createTaxRule(tenantId, dto);
  }

  @Get('tax-rules')
  @RequirePermissions('pricing:read')
  async listTaxRules() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pricingService.listTaxRules(tenantId);
  }

  @Get('calculate')
  @RequirePermissions('pricing:read')
  async calculate(
    @Query('priceListId') priceListId: string,
    @Query('itemId') itemId: string,
    @Query('uomId') uomId: string,
    @Query('quantity') quantity: string,
    @Query('discountPercent') discountPercent?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pricingService.calculatePriceAndTax(tenantId, {
      priceListId,
      itemId,
      uomId,
      quantity: parseFloat(quantity) || 1,
      discountPercent: discountPercent ? parseFloat(discountPercent) : 0,
    });
  }
}
