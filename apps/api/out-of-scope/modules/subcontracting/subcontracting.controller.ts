/**
 * @fileoverview REST API Controller for Subcontracting & Outside Job-Work
 * @module modules/subcontracting/subcontracting.controller
 */

import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { SubcontractingService } from './subcontracting.service';
import { CreateSubcontractingOrderDto } from './dtos/create-subcontracting-order.dto';
import { TransferSuppliedItemsDto } from './dtos/transfer-supplied-items.dto';
import { ReceiveSubcontractingGoodsDto } from './dtos/receive-subcontracting-goods.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/subcontracting')
@UseGuards(RbacGuard)
export class SubcontractingController {
  constructor(private readonly subcontractingService: SubcontractingService) {}

  @Post('orders')
  @RequirePermissions('subcontracting:create')
  async createOrder(@Body() dto: CreateSubcontractingOrderDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.subcontractingService.createOrder(tenantId, dto);
  }

  @Post('orders/:id/transfer')
  @RequirePermissions('subcontracting:update')
  async transferMaterials(@Param('id') id: string, @Body() dto: TransferSuppliedItemsDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.subcontractingService.transferMaterials(tenantId, id, dto);
  }

  @Post('orders/:id/receive')
  @RequirePermissions('subcontracting:update')
  async receiveGoods(@Param('id') id: string, @Body() dto: ReceiveSubcontractingGoodsDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.subcontractingService.receiveGoods(tenantId, id, dto);
  }

  @Get('orders/:id')
  @RequirePermissions('subcontracting:read')
  async getOrder(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.subcontractingService.getOrder(tenantId, id);
  }

  @Get('orders')
  @RequirePermissions('subcontracting:read')
  async listOrders() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.subcontractingService.listOrders(tenantId);
  }
}
