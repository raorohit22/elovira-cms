/**
 * @fileoverview REST API Controller for Procurement Module (Wave 2.2)
 * @module modules/procurement/procurement.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { ProcurementService } from './procurement.service';
import { CreateSupplierDto } from './dtos/create-supplier.dto';
import { CreatePurchaseOrderDto } from './dtos/create-purchase-order.dto';
import { CreateGrnDto } from './dtos/create-grn.dto';
import { CreatePurchaseInvoiceDto } from './dtos/create-purchase-invoice.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/procurement')
@UseGuards(RbacGuard)
export class ProcurementController {
  constructor(private readonly procurementService: ProcurementService) {}

  @Post('suppliers')
  @RequirePermissions('procurement:write')
  async createSupplier(@Body() dto: CreateSupplierDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.procurementService.createSupplier(tenantId, dto);
  }

  @Get('suppliers')
  @RequirePermissions('procurement:read')
  async listSuppliers() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.procurementService.listSuppliers(tenantId);
  }

  @Post('purchase-orders')
  @RequirePermissions('procurement:write')
  async createPurchaseOrder(@Body() dto: CreatePurchaseOrderDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.procurementService.createPurchaseOrder(tenantId, dto);
  }

  @Get('purchase-orders/:id')
  @RequirePermissions('procurement:read')
  async getPurchaseOrder(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.procurementService.getPurchaseOrder(tenantId, id);
  }

  @Post('goods-receipts')
  @RequirePermissions('procurement:write')
  async receiveGoods(@Body() dto: CreateGrnDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.procurementService.receiveGoods(tenantId, dto);
  }

  @Post('invoices')
  @RequirePermissions('procurement:write')
  async createPurchaseInvoice(@Body() dto: CreatePurchaseInvoiceDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.procurementService.createPurchaseInvoice(tenantId, dto);
  }
}
