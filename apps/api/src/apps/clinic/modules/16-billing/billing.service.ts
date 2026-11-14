import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, NotFoundException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { InvoiceRecord, InvoicePaymentRecord, InvoiceItemRecord } from '../../clinic.types';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { DocumentsService as CoreDocumentsService } from '../../../../modules/documents/documents.service';
import { RegionalService } from '../../../../modules/regional/regional.service';
import { AccountingService } from '../../../../modules/accounting/accounting.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import { LocalizationService } from '../../../../modules/localization/localization.service';
import { JournalEntryRecord } from '../../../../modules/accounting/accounting.types';
import { TaxCalculationResult, EInvoiceRecord } from '../../../../modules/regional/regional.types';
import { CreateInvoiceDto, RecordPaymentDto } from '../../dtos/clinic.dtos';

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

  async createInvoice(tenantId: string, dto: CreateInvoiceDto): Promise<InvoiceRecord> {
    // Sequential Atomic Identification via Core NumberingService (Enterprise Standard)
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
    const tax = dto.taxAmount || 0;
    const total = Math.round((subtotal - discount + tax) * 100) / 100;

    const record: InvoiceRecord = {
      id,
      tenantId,
      invoiceNumber: invNum,
      patientId: dto.patientId,
      encounterId: dto.encounterId,
      subtotal,
      discountAmount: discount,
      taxAmount: tax,
      totalAmount: total,
      paidAmount: 0,
      balanceAmount: total,
      status: 'UNPAID',
      items,
      createdAt: now,
      updatedAt: now,
    };

    if (this.repository) {
      await this.repository.createInvoice(record);
    } else {
      (this.memory ? this.memory.invoices : this.memoryInvoices).set(id, record);
    }

    if (this.eventBus) {
      this.eventBus.publish(
        'clinic.invoice.created',
        { invoiceId: record.id, invoiceNumber: record.invoiceNumber, patientId: record.patientId, totalAmount: record.totalAmount },
        tenantId,
      ).catch((err) => this.logger.warn(`Failed to emit invoice created event: ${err.message}`));
    }
    this.logger.log(`[BillingService] Created invoice ${record.invoiceNumber} (Total: ${record.totalAmount})`);
    return record;
  }

  async recordPayment(tenantId: string, invoiceId: string, dto: RecordPaymentDto): Promise<InvoicePaymentRecord> {
    // Sequential Atomic Identification via Core NumberingService (Enterprise Standard)
    const payNum = this.numberingService
      ? await this.numberingService.generateNextNumber(tenantId, 'PAY')
      : `PAY-${Date.now().toString().slice(-6)}`;
    const recNum = `REC-${payNum}`;
    const id = `pay_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: InvoicePaymentRecord = {
      id,
      tenantId,
      invoiceId,
      paymentNumber: payNum,
      receiptNumber: recNum,
      paymentMethod: dto.paymentMethod,
      amount: dto.amount,
      transactionReference: dto.transactionReference,
      paymentDate: now,
      isRefund: false,
      notes: dto.notes,
      createdAt: now,
    };

    if (this.repository) {
      await this.repository.recordPayment(record);
    } else {
      const inv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
      if (!inv || inv.tenantId !== tenantId) throw new NotFoundException(`Invoice '${invoiceId}' not found`);
      inv.paidAmount = Math.round((inv.paidAmount + dto.amount) * 100) / 100;
      inv.balanceAmount = Math.max(0, Math.round((inv.totalAmount - inv.paidAmount) * 100) / 100);
      inv.status = inv.balanceAmount === 0 ? 'PAID' : 'PARTIALLY_PAID';
      inv.updatedAt = now;
    }

    if (this.eventBus) {
      this.eventBus.publish(
        'clinic.invoice.paid',
        { invoiceId, paymentNumber: record.paymentNumber, amount: record.amount },
        tenantId,
      ).catch((err) => this.logger.warn(`Failed to emit invoice paid event: ${err.message}`));
    }
    this.logger.log(`[BillingService] Recorded payment ${record.paymentNumber} for invoice ${invoiceId}`);
    return record;
  }

  async listInvoices(tenantId: string, patientId: string): Promise<InvoiceRecord[]> {
    if (this.repository) {
      return this.repository.listInvoicesForPatient(tenantId, patientId);
    }
    return Array.from((this.memory ? this.memory.invoices : this.memoryInvoices).values()).filter((i) => i.tenantId === tenantId && i.patientId === patientId);
  }
  /**
   * Generates an official rendered itemized patient invoice via the core document template engine.
   */
  async renderInvoiceDocument(
    tenantId: string,
    invoiceId: string,
    clinicName: string = 'Clinic Healthcare',
  ): Promise<string> {
    const inv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
    if (!inv || inv.tenantId !== tenantId) return 'Invoice not found';
    if (!this.coreDocuments) return `INVOICE: ${inv.invoiceNumber} - Total: ${inv.totalAmount}`;

    try {
      await this.coreDocuments.createTemplate(tenantId, {
        code: 'CLINICAL_INVOICE',
        name: 'Invoice Receipt',
        format: 'html',
        headerTemplate: '<div class="header"><h1>{{clinicName}}</h1></div>',
        content: '<div><p>Invoice #: {{invoiceNumber}}</p><ul>{{#each items}}<li>{{description}}: ${{unitPrice}} x {{quantity}}</li>{{/each}}</ul><p>Total: ${{totalAmount}}</p></div>',
      });
    } catch (_) {}

    const result = await this.coreDocuments.renderDocument(tenantId, 'CLINICAL_INVOICE', {
      clinicName,
      invoiceNumber: inv.invoiceNumber,
      items: inv.items,
      totalAmount: inv.totalAmount,
    });
    return result.content;
  }

  /**
   * Calculates jurisdiction-compliant medical VAT/GST using core RegionalService.
   */
  async calculateRegionalTax(
    tenantId: string,
    subtotal: number,
    countryCode: any,
    fromState?: string,
    toState?: string,
  ): Promise<TaxCalculationResult | null> {
    if (!this.regionalService) return null;
    return this.regionalService.calculateTax(tenantId, {
      countryCode,
      subtotal,
      fromState,
      toState,
    });
  }

  /**
   * Generates a signed e-Invoice (ZATCA QR code / Tax IRN) for a finalized clinic invoice.
   */
  async generateElectronicInvoice(
    tenantId: string,
    invoiceId: string,
    sellerDetails: {
      sellerName: string;
      sellerTaxId: string;
      countryCode: any;
      buyerName?: string;
    },
  ): Promise<EInvoiceRecord | null> {
    const inv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
    if (!inv || inv.tenantId !== tenantId) throw new NotFoundException(`Invoice '${invoiceId}' not found`);
    if (!this.regionalService) return null;

    return this.regionalService.generateEInvoice(tenantId, {
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      issueDate: inv.createdAt,
      sellerName: sellerDetails.sellerName,
      sellerTaxId: sellerDetails.sellerTaxId,
      buyerName: sellerDetails.buyerName || inv.patientId,
      totalAmount: inv.totalAmount,
      taxAmount: inv.taxAmount,
      countryCode: sellerDetails.countryCode,
    });
  }

  /**
   * Posts an approved patient invoice to the General Ledger via AccountingService double-entry engine.
   * Debit: Accounts Receivable (Asset) | Credit: Clinical Revenue (Income)
   */
  async postInvoiceToGeneralLedger(
    tenantId: string,
    invoiceId: string,
    fiscalYearId: string,
    accounts: { arAccountId: string; revenueAccountId: string },
  ): Promise<JournalEntryRecord | null> {
    const inv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
    if (!inv || inv.tenantId !== tenantId) throw new NotFoundException(`Invoice '${invoiceId}' not found`);
    if (!this.accountingService) return null;

    return this.accountingService.createAndSubmitJournalEntry(tenantId, {
      voucherNo: `JE-${inv.invoiceNumber}`,
      postingDate: new Date().toISOString(),
      fiscalYearId,
      userRemark: `Clinical OPD/IPD invoice recognition for patient ${inv.patientId}`,
      lines: [
        {
          accountId: accounts.arAccountId,
          debitAmount: inv.totalAmount,
          creditAmount: 0,
          partyType: 'PATIENT',
          partyId: inv.patientId,
          userRemark: 'Accounts Receivable',
        },
        {
          accountId: accounts.revenueAccountId,
          debitAmount: 0,
          creditAmount: inv.totalAmount,
          userRemark: 'Healthcare Consultation Revenue',
        },
      ],
    });
  }

  /**
   * Posts patient payment settlement to the General Ledger via AccountingService double-entry engine.
   * Debit: Cash / Bank (Asset) | Credit: Accounts Receivable (Asset)
   */
  async postPaymentToGeneralLedger(
    tenantId: string,
    invoiceId: string,
    paymentNumber: string,
    amount: number,
    fiscalYearId: string,
    accounts: { cashAccountId: string; arAccountId: string },
  ): Promise<JournalEntryRecord | null> {
    const inv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
    if (!inv || inv.tenantId !== tenantId) throw new NotFoundException(`Invoice '${invoiceId}' not found`);
    if (!this.accountingService) return null;

    return this.accountingService.createAndSubmitJournalEntry(tenantId, {
      voucherNo: `JE-${paymentNumber}`,
      postingDate: new Date().toISOString(),
      fiscalYearId,
      userRemark: `Patient payment settlement for invoice ${inv.invoiceNumber}`,
      lines: [
        {
          accountId: accounts.cashAccountId,
          debitAmount: amount,
          creditAmount: 0,
          userRemark: 'Cash / Bank receipt',
        },
        {
          accountId: accounts.arAccountId,
          debitAmount: 0,
          creditAmount: amount,
          partyType: 'PATIENT',
          partyId: inv.patientId,
          userRemark: 'Accounts Receivable settlement',
        },
      ],
    });
  }

  /**
   * Converts invoice total into patient requested foreign currency (e.g. for medical tourism).
   */
  convertInvoiceCurrency(
    tenantId: string,
    invoiceId: string,
    targetCurrency: string,
    sourceCurrency = 'USD',
  ): { originalAmount: number; originalCurrency: string; convertedAmount: number; targetCurrency: string } | null {
    const inv = (this.memory ? this.memory.invoices : this.memoryInvoices).get(invoiceId);
    if (!inv || inv.tenantId !== tenantId) throw new NotFoundException(`Invoice '${invoiceId}' not found`);
    if (!this.localizationService) return null;

    const converted = this.localizationService.convertCurrency(tenantId, inv.totalAmount, sourceCurrency, targetCurrency);
    return {
      originalAmount: inv.totalAmount,
      originalCurrency: sourceCurrency,
      convertedAmount: converted,
      targetCurrency,
    };
  }

  /**
   * Formats a monetary amount according to locale currency formatting conventions.
   */
  formatInvoiceAmount(tenantId: string, amount: number, currencyCode: string, localeCode = 'en-US'): string {
    if (!this.localizationService) return `${currencyCode} ${amount}`;
    return this.localizationService.formatCurrency(tenantId, amount, currencyCode);
  }

  /**
   * Lists all invoices across the clinic within a tenant scope.
   */
  async listAllInvoices(tenantId: string): Promise<InvoiceRecord[]> {
    if (this.repository) {
      return this.repository.listAllInvoices(tenantId);
    }
    return Array.from(this.memory ? this.memory.invoices.values() : this.memoryInvoices.values()).filter(
      (i) => i.tenantId === tenantId,
    );
  }
}
