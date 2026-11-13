/**
 * @fileoverview REST API Controller for Storefront & Digital Commerce (Wave 5.3)
 * @module modules/storefront/storefront.controller
 */

import { Controller, Post, Get, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { StorefrontService } from './storefront.service';
import { CreateStoreDto } from './dtos/create-store.dto';
import { CreateCartDto } from './dtos/create-cart.dto';
import { AddCartItemDto } from './dtos/add-cart-item.dto';
import { CheckoutCartDto } from './dtos/checkout-cart.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/storefront')
@UseGuards(RbacGuard)
export class StorefrontController {
  constructor(private readonly storefrontService: StorefrontService) {}

  @Post('stores')
  @RequirePermissions('storefront:manage')
  async createStore(@Body() dto: CreateStoreDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.storefrontService.createStore(tenantId, dto);
  }

  @Get('stores')
  @RequirePermissions('storefront:read')
  async listStores() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.storefrontService.listStores(tenantId);
  }

  @Get('stores/:id')
  @RequirePermissions('storefront:read')
  async getStore(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.storefrontService.getStore(tenantId, id);
  }

  @Post('carts')
  @RequirePermissions('storefront:write')
  async createCart(@Body() dto: CreateCartDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.storefrontService.createCart(tenantId, dto);
  }

  @Get('carts/:id')
  @RequirePermissions('storefront:read')
  async getCart(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.storefrontService.getCart(tenantId, id);
  }

  @Post('carts/:id/items')
  @RequirePermissions('storefront:write')
  async addItemToCart(@Param('id') id: string, @Body() dto: AddCartItemDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.storefrontService.addItemToCart(tenantId, id, dto);
  }

  @Delete('carts/:id/items/:itemId')
  @RequirePermissions('storefront:write')
  async removeItemFromCart(@Param('id') id: string, @Param('itemId') itemId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.storefrontService.removeItemFromCart(tenantId, id, itemId);
  }

  @Post('carts/:id/checkout')
  @RequirePermissions('storefront:write')
  async checkoutCart(@Param('id') id: string, @Body() dto: CheckoutCartDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.storefrontService.checkoutCart(tenantId, id, dto);
  }
}
