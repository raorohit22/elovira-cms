import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { AccountingService } from '../../../../modules/accounting/accounting.service';
import { JournalEntryRecord } from '../../../../modules/accounting/accounting.types';
import { DocumentsService as CoreDocumentsService } from '../../../../modules/documents/documents.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import { LocalizationService } from '../../../../modules/localization/localization.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { RegionalService } from '../../../../modules/regional/regional.service';
import { EInvoiceRecord, RegionalCountryCode, TaxCalculationResult, TaxLineResult } from '../../../../modules/regional/regional.types';
import { InvoiceItemRecord, InvoicePaymentRecord, InvoiceRecord } from '../../clinic.types';
import { CreateInvoiceDto, RecordPaymentDto } from '../../dtos/clinic.dtos';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { autoPostInvoiceJournal, autoPostPaymentJournal, buildInvoicePdfBuffer } from './billing-integration.helper';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly memoryInvoices = new Map<string, InvoiceRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly numberingService?: NumberingService,
    @Optional() private readonly coreDocuments?: CoreDocumentsService,
    @Optional() private readonly regionalService?: RegionalService,
    @Optional() private readonly accountingService?: AccountingService,
    @Optional() private readonly eventBus?: EventBusService,
    @Optional() private readonly localizationService?: LocalizationService,
  ) {}

  private async resolveInvoice(tenantId: string, invoiceId: string): Promise<InvoiceRecord> {
    if (this.repository) {
      const dbInv = await this.repository.findInvoiceById(tenantId, invoiceId);
      if (dbInv) return dbInv;
    }
    const memInv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
    if (!memInv || memInv.tenantId !== tenantId) {
      throw new NotFoundException(`Invoice '${invoiceId}' not found`);
    }
    return memInv;
  }

  async getInvoice(tenantId: string, invoiceId: string): Promise<InvoiceRecord> {
    return this.resolveInvoice(tenantId, invoiceId);
  }

  async createInvoice(tenantId: string, dto: CreateInvoiceDto): Promise<InvoiceRecord> {
    const invNum = this.numberingService
      ? await this.numberingService.generateNextNumber(tenantId, 'INV')
      : `INV-${Date.now().toString().slice(-6)}`;
    const id = `inv_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    let subtotal = 0;
    const items: InvoiceItemRecord[] = dto.items.map((item) => {
      const lineTotal = Math.round(item.quantity * item.unitPrice * 100) / 100;
      subtotal += lineTotal;
      return {
        id: `invi_${crypto.randomBytes(6).toString('hex')}`,
        tenantId,
        invoiceId: id,
        itemType: item.itemType,
        itemCode: item.itemCode,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: lineTotal,
        totalAmount: lineTotal,
        createdAt: now,
      };
    });

    const discount = dto.discountAmount || 0;
    const taxableBase = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
    let tax = dto.taxAmount;
    let taxBreakdown: TaxLineResult[] = [];

    if (tax === undefined && this.regionalService && dto.countryCode) {
      const calc = await this.regionalService.calculateTax(tenantId, {
        countryCode: dto.countryCode.toUpperCase() as RegionalCountryCode,
        subtotal: taxableBase,
        fromState: dto.fromState,
        toState: dto.toState,
        hsnSacCode: dto.hsnSacCode,
      });
      tax = calc.totalTax;
      taxBreakdown = calc.taxLines;
    }
    const finalTax = tax || 0;
    const total = Math.round((taxableBase + finalTax) * 100) / 100;

    const record: InvoiceRecord & { countryCode?: string; hsnSacCode?: string; taxBreakdown?: TaxLineResult[] } = {
      id,
      tenantId,
      invoiceNumber: invNum,
      patientId: dto.patientId,
      encounterId: dto.encounterId,
      subtotal,
      discountAmount: discount,
      taxAmount: finalTax,
      totalAmount: total,
      paidAmount: 0,
      balanceAmount: total,
      status: 'UNPAID',
      dueDate: dto.dueDate || undefined,
      items,
      countryCode: dto.countryCode,
      hsnSacCode: dto.hsnSacCode,
      taxBreakdown,
      createdAt: now,
      updatedAt: now,
    };

    if (this.repository) {
      await this.repository.createInvoice(record);
      if (this.accountingService) {
        await autoPostInvoiceJournal(this.accountingService, tenantId, record);
      }
    } else {
      (this.memory ? this.memory.invoices : this.memoryInvoices).set(id, record);
    }

    if (this.eventBus) {
      this.eventBus
        .publish('clinic.invoice.created', { invoiceId: record.id, invoiceNumber: record.invoiceNumber, patientId: record.patientId, totalAmount: record.totalAmount }, tenantId)
        .catch((err: Error) => this.logger.warn(`Failed to emit invoice created event: ${err.message}`));
    }
    return record;
  }

  async recordPayment(tenantId: string, invoiceId: string, dto: RecordPaymentDto): Promise<InvoicePaymentRecord> {
    const payNum = this.numberingService
      ? await this.numberingService.generateNextNumber(tenantId, 'PAY')
      : `PAY-${Date.now().toString().slice(-6)}`;
    const id = `pay_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();
    const record: InvoicePaymentRecord = {
      id,
      tenantId,
      invoiceId,
      paymentNumber: payNum,
      receiptNumber: `REC-${payNum}`,
      paymentMethod: dto.paymentMethod,
      amount: dto.amount,
      transactionReference: dto.transactionReference,
      paymentDate: now,
      isRefund: false,
      notes: dto.notes,
      createdAt: now,
    };

    if (this.repository) {
      const inv = await this.resolveInvoice(tenantId, invoiceId);
      await this.repository.recordPayment(record);
      if (this.accountingService) {
        await autoPostPaymentJournal(this.accountingService, tenantId, inv.invoiceNumber, inv.patientId, record.paymentNumber, record.amount);
      }
    } else {
      const inv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
      if (!inv || inv.tenantId !== tenantId) throw new NotFoundException(`Invoice '${invoiceId}' not found`);
      inv.paidAmount = Math.round((inv.paidAmount + dto.amount) * 100) / 100;
      inv.balanceAmount = Math.max(0, Math.round((inv.totalAmount - inv.paidAmount) * 100) / 100);
      inv.status = inv.balanceAmount === 0 ? 'PAID' : 'PARTIALLY_PAID';
      inv.updatedAt = now;
    }

    if (this.eventBus) {
      this.eventBus
        .publish('clinic.invoice.paid', { invoiceId, paymentNumber: record.paymentNumber, amount: record.amount }, tenantId)
        .catch((err: Error) => this.logger.warn(`Failed to emit invoice paid event: ${err.message}`));
    }
    return record;
  }

  async listInvoices(tenantId: string, patientId: string): Promise<InvoiceRecord[]> {
    if (this.repository) return this.repository.listInvoicesForPatient(tenantId, patientId);
    return Array.from((this.memory ? this.memory.invoices : this.memoryInvoices).values()).filter(
      (i) => i.tenantId === tenantId && i.patientId === patientId,
    );
  }

  async renderInvoicePdf(
    tenantId: string,
    invoiceId: string,
    options?: { paperPreset?: string; templateCode?: string; actorId?: string },
  ): Promise<{ invoice: InvoiceRecord; buffer: Buffer }> {
    const invoice = await this.resolveInvoice(tenantId, invoiceId);
    if (this.coreDocuments) {
      const templateCode =
        options?.templateCode ||
        (options?.paperPreset?.startsWith('THERMAL') ? 'THERMAL_RECEIPT_80MM' : 'CLINICAL_INVOICE');
      const documentType = templateCode === 'THERMAL_RECEIPT_80MM' ? 'payment_receipt' : 'clinical_invoice';
      const { buffer } = await this.coreDocuments.renderPdfDocument(
        tenantId,
        {
          documentType,
          templateCode,
          entityId: invoice.id,
          paperConfig: options?.paperPreset ? { presetCode: options.paperPreset } : undefined,
          context: {
            invoiceNumber: invoice.invoiceNumber,
            status: invoice.status,
            subtotal: invoice.subtotal,
            discountAmount: invoice.discountAmount,
            taxAmount: invoice.taxAmount,
            totalAmount: invoice.totalAmount,
            paidAmount: invoice.paidAmount,
            balanceAmount: invoice.balanceAmount,
            items: invoice.items || [],
            patient: {
              id: invoice.patientId,
              name: invoice.patientName || invoice.patientId,
            },
            patientName: invoice.patientName || invoice.patientId,
            document: {
              number: invoice.invoiceNumber,
              date: invoice.createdAt ? new Date(invoice.createdAt).toISOString() : new Date().toISOString(),
              title: `Tax Invoice #${invoice.invoiceNumber}`,
            },
          },
        },
        options?.actorId || 'system',
      );
      return { invoice, buffer };
    }
    const buffer = await buildInvoicePdfBuffer(invoice);
    return { invoice, buffer };
  }

  async renderInvoicePreview(
    tenantId: string,
    invoiceId: string,
    options?: { paperPreset?: string; templateCode?: string; actorId?: string },
  ) {
    const invoice = await this.resolveInvoice(tenantId, invoiceId);
    if (!this.coreDocuments) {
      return { content: await this.renderInvoiceDocument(tenantId, invoiceId) };
    }
    const templateCode =
      options?.templateCode ||
      (options?.paperPreset?.startsWith('THERMAL') ? 'THERMAL_RECEIPT_80MM' : 'CLINICAL_INVOICE');
    const documentType = templateCode === 'THERMAL_RECEIPT_80MM' ? 'payment_receipt' : 'clinical_invoice';
    return this.coreDocuments.renderPreview(
      tenantId,
      {
        documentType,
        templateCode,
        entityId: invoice.id,
        paperConfig: options?.paperPreset ? { presetCode: options.paperPreset } : undefined,
        context: {
          invoiceNumber: invoice.invoiceNumber,
          status: invoice.status,
          subtotal: invoice.subtotal,
          discountAmount: invoice.discountAmount,
          taxAmount: invoice.taxAmount,
          totalAmount: invoice.totalAmount,
          paidAmount: invoice.paidAmount,
          balanceAmount: invoice.balanceAmount,
          items: invoice.items || [],
          patient: { id: invoice.patientId, name: invoice.patientName || invoice.patientId },
          patientName: invoice.patientName || invoice.patientId,
          document: {
            number: invoice.invoiceNumber,
            date: invoice.createdAt ? new Date(invoice.createdAt).toISOString() : new Date().toISOString(),
            title: `Tax Invoice #${invoice.invoiceNumber}`,
          },
        },
      },
      options?.actorId || 'system',
    );
  }

  async renderInvoiceDocument(tenantId: string, invoiceId: string, clinicName = 'Clinic Healthcare'): Promise<string> {
    const inv = await this.resolveInvoice(tenantId, invoiceId).catch(() => null);
    if (!inv) return 'Invoice not found';
    if (!this.coreDocuments) return `INVOICE: ${inv.invoiceNumber} - Total: ${inv.totalAmount}`;
    try {
      await this.coreDocuments.createTemplate(tenantId, {
        code: 'CLINICAL_INVOICE',
        name: 'Invoice Receipt',
        format: 'html',
        headerTemplate: '<div class="header"><h1>{{clinicName}}</h1></div>',
        content: '<div><p>Invoice #: {{invoiceNumber}}</p><ul>{{#each items}}<li>{{description}}: ${{unitPrice}} x {{quantity}}</li>{{/each}}</ul><p>Total: ${{totalAmount}}</p></div>',
      });
    } catch {}
    const res = await this.coreDocuments.renderDocument(tenantId, 'CLINICAL_INVOICE', { clinicName, invoiceNumber: inv.invoiceNumber, items: inv.items, totalAmount: inv.totalAmount });
    return res.content;
  }

  async calculateRegionalTax(tenantId: string, subtotal: number, countryCode: RegionalCountryCode, fromState?: string, toState?: string): Promise<TaxCalculationResult | null> {
    if (!this.regionalService) return null;
    return this.regionalService.calculateTax(tenantId, { countryCode, subtotal, fromState, toState });
  }

  async generateElectronicInvoice(tenantId: string, invoiceId: string, sellerDetails: { sellerName: string; sellerTaxId: string; countryCode: RegionalCountryCode; buyerName?: string }): Promise<EInvoiceRecord | null> {
    const inv = await this.resolveInvoice(tenantId, invoiceId);
    if (!this.regionalService) return null;
    return this.regionalService.generateEInvoice(tenantId, { invoiceId: inv.id, invoiceNumber: inv.invoiceNumber, issueDate: inv.createdAt, sellerName: sellerDetails.sellerName, sellerTaxId: sellerDetails.sellerTaxId, buyerName: sellerDetails.buyerName || inv.patientId, totalAmount: inv.totalAmount, taxAmount: inv.taxAmount, countryCode: sellerDetails.countryCode });
  }

  async postInvoiceToGeneralLedger(tenantId: string, invoiceId: string, fiscalYearId: string, accounts: { arAccountId: string; revenueAccountId: string }): Promise<JournalEntryRecord | null> {
    const inv = await this.resolveInvoice(tenantId, invoiceId);
    if (!this.accountingService) return null;
    return this.accountingService.createAndSubmitJournalEntry(tenantId, {
      voucherNo: `JE-${inv.invoiceNumber}`,
      postingDate: new Date().toISOString(),
      fiscalYearId,
      userRemark: `Clinical OPD/IPD invoice recognition for patient ${inv.patientId}`,
      lines: [
        { accountId: accounts.arAccountId, debitAmount: inv.totalAmount, creditAmount: 0, partyType: 'PATIENT', partyId: inv.patientId, userRemark: 'Accounts Receivable' },
        { accountId: accounts.revenueAccountId, debitAmount: 0, creditAmount: inv.totalAmount, userRemark: 'Healthcare Consultation Revenue' },
      ],
    });
  }

  async postPaymentToGeneralLedger(tenantId: string, invoiceId: string, paymentNumber: string, amount: number, fiscalYearId: string, accounts: { cashAccountId: string; arAccountId: string }): Promise<JournalEntryRecord | null> {
    const inv = await this.resolveInvoice(tenantId, invoiceId);
    if (!this.accountingService) return null;
    return this.accountingService.createAndSubmitJournalEntry(tenantId, {
      voucherNo: `JE-${paymentNumber}`,
      postingDate: new Date().toISOString(),
      fiscalYearId,
      userRemark: `Patient payment settlement for invoice ${inv.invoiceNumber}`,
      lines: [
        { accountId: accounts.cashAccountId, debitAmount: amount, creditAmount: 0, userRemark: 'Cash / Bank receipt' },
        { accountId: accounts.arAccountId, debitAmount: 0, creditAmount: amount, partyType: 'PATIENT', partyId: inv.patientId, userRemark: 'Accounts Receivable settlement' },
      ],
    });
  }

  convertInvoiceCurrency(tenantId: string, invoiceId: string, targetCurrency: string, sourceCurrency = 'USD') {
    const inv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
    if (!inv || inv.tenantId !== tenantId) throw new NotFoundException(`Invoice '${invoiceId}' not found`);
    if (!this.localizationService) return null;
    return { originalAmount: inv.totalAmount, originalCurrency: sourceCurrency, convertedAmount: this.localizationService.convertCurrency(tenantId, inv.totalAmount, sourceCurrency, targetCurrency), targetCurrency };
  }

  formatInvoiceAmount(tenantId: string, amount: number, currencyCode: string, _localeCode?: string): string {
    return this.localizationService ? this.localizationService.formatCurrency(tenantId, amount, currencyCode) : `${currencyCode} ${amount}`;
  }

  async listAllInvoices(tenantId: string): Promise<InvoiceRecord[]> {
    if (this.repository) return this.repository.listAllInvoices(tenantId);
    return Array.from((this.memory ? this.memory.invoices : this.memoryInvoices).values()).filter((i) => i.tenantId === tenantId);
  }
}
