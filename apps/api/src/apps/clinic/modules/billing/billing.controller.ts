import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { buildContentDisposition } from '../../../../modules/documents/engine/content-disposition.helper';
import { CreateInvoiceDto, RecordPaymentDto } from '../../dtos/clinic.dtos';
import { BillingService } from './billing.service';

@ApiTags('Clinic: 16. Billing, Invoicing & Receipts')
@ApiBearerAuth()
@Controller('clinic')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('invoices')
  @RequirePermissions('clinic:invoices:read')
  @ApiOperation({ summary: 'List all clinic invoices' })
  async listAll() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.listAllInvoices(tenantId);
  }

  @Get('invoices/:id')
  @RequirePermissions('clinic:invoices:read')
  @ApiOperation({ summary: 'Get a single itemized invoice by ID' })
  async getById(@Param('id') invoiceId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.getInvoice(tenantId, invoiceId);
  }

  @Get('invoices/:id/preview')
  @RequirePermissions('clinic:invoices:read')
  @ApiOperation({ summary: 'Render branded HTML print preview for an invoice or thermal receipt' })
  async previewInvoice(
    @Param('id') invoiceId: string,
    @Query('paperPreset') paperPreset?: string,
    @Query('templateCode') templateCode?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const actorId = RequestContext.getUserId() || 'system';
    return this.billingService.renderInvoicePreview(tenantId, invoiceId, {
      paperPreset,
      templateCode,
      actorId,
    });
  }

  @Get('invoices/:id/pdf')
  @RequirePermissions('clinic:invoices:read')
  @ApiOperation({ summary: 'Download rendered PDF invoice or thermal receipt' })
  async downloadPdf(
    @Param('id') invoiceId: string,
    @Query('paperPreset') paperPreset: string | undefined,
    @Query('templateCode') templateCode: string | undefined,
    @Res() res: Response,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const actorId = RequestContext.getUserId() || 'system';
    const { invoice, buffer } = await this.billingService.renderInvoicePdf(tenantId, invoiceId, {
      paperPreset,
      templateCode,
      actorId,
    });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', `${invoice.invoiceNumber}.pdf`));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  }

  @Post('invoices')
  @RequirePermissions('clinic:invoices:write')
  @ApiOperation({ summary: 'Create itemized clinic invoice with automatic GL posting & regional GST' })
  @ApiResponse({ status: 201, description: 'Invoice generated and posted to General Ledger' })
  async create(@Body() dto: CreateInvoiceDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.createInvoice(tenantId, dto);
  }

  @Post('invoices/:id/payments')
  @RequirePermissions('clinic:invoices:write')
  @ApiOperation({ summary: 'Record payment against clinic invoice and post Cash vs AR GL entry' })
  @ApiResponse({ status: 201, description: 'Payment recorded and settled in General Ledger' })
  async pay(@Param('id') invoiceId: string, @Body() dto: RecordPaymentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.recordPayment(tenantId, invoiceId, dto);
  }

  @Get('patients/:id/invoices')
  @RequirePermissions('clinic:invoices:read')
  @ApiOperation({ summary: 'List all historical invoices and billing ledgers for a patient' })
  async listByPatient(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.billingService.listInvoices(tenantId, patientId);
  }
}
