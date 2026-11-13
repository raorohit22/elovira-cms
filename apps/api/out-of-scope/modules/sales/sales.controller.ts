/**
 * @fileoverview REST API Controller for Commercial Sales Module (Wave 2.3)
 * @module modules/sales/sales.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { SalesService } from './sales.service';
import { CreateCustomerDto } from './dtos/create-customer.dto';
import { CreateSalesOrderDto } from './dtos/create-sales-order.dto';
import { CreateDeliveryNoteDto } from './dtos/create-delivery-note.dto';
import { CreateSalesInvoiceDto } from './dtos/create-sales-invoice.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/sales')
@UseGuards(RbacGuard)
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post('customers')
  @RequirePermissions('sales:write')
  async createCustomer(@Body() dto: CreateCustomerDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.salesService.createCustomer(tenantId, dto);
  }

  @Get('customers')
  @RequirePermissions('sales:read')
  async listCustomers() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.salesService.listCustomers(tenantId);
  }

  @Post('orders')
  @RequirePermissions('sales:write')
  async createSalesOrder(@Body() dto: CreateSalesOrderDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.salesService.createSalesOrder(tenantId, dto);
  }

  @Get('orders/:id')
  @RequirePermissions('sales:read')
  async getSalesOrder(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.salesService.getSalesOrder(tenantId, id);
  }

  @Post('delivery-notes')
  @RequirePermissions('sales:write')
  async dispatchDeliveryNote(@Body() dto: CreateDeliveryNoteDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.salesService.dispatchDeliveryNote(tenantId, dto);
  }

  @Post('invoices')
  @RequirePermissions('sales:write')
  async createSalesInvoice(@Body() dto: CreateSalesInvoiceDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.salesService.createSalesInvoice(tenantId, dto);
  }
}
