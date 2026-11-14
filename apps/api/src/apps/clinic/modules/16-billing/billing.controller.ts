import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { BillingService } from './billing.service';
import { CreateInvoiceDto, RecordPaymentDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 16. Billing, Invoicing & Receipts')
@ApiBearerAuth()
@Controller('clinic')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('invoices')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List all clinic invoices' })
  @ApiResponse({ status: 200, description: 'All invoices retrieved successfully' })
  async listAll() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.listAllInvoices(tenantId);
  }

  @Post('invoices')
  @RequirePermissions('billing:write')
  @ApiOperation({ summary: 'Create itemized clinic invoice with taxes and discounts' })
  @ApiResponse({ status: 201, description: 'Invoice generated successfully' })
  async create(@Body() dto: CreateInvoiceDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.createInvoice(tenantId, dto);
  }

  @Post('invoices/:id/payments')
  @RequirePermissions('billing:write')
  @ApiOperation({ summary: 'Record payment against clinic invoice and clear balance' })
  @ApiResponse({ status: 201, description: 'Payment recorded and receipt generated' })
  async pay(@Param('id') invoiceId: string, @Body() dto: RecordPaymentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.recordPayment(tenantId, invoiceId, dto);
  }

  @Get('patients/:id/invoices')
  @RequirePermissions('billing:read')
  @ApiOperation({ summary: 'List all historical invoices and billing ledgers for a patient' })
  async listByPatient(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.listInvoices(tenantId, patientId);
  }
}
