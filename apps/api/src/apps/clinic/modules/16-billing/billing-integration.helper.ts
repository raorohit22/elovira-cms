/**
 * @fileoverview Invoice GL Posting & PDF Rendering Helpers
 * @module apps/clinic/modules/16-billing/billing-integration.helper
 */

import * as PDFDocument from 'pdfkit';
import { AccountingService } from '../../../../modules/accounting/accounting.service';
import { InvoiceRecord } from '../../clinic.types';

/** Posts a balanced double-entry journal entry when a DB-backed invoice is generated. */
export async function autoPostInvoiceJournal(
  accountingService: AccountingService,
  tenantId: string,
  inv: InvoiceRecord,
): Promise<void> {
  if (inv.totalAmount <= 0) return;
  const scaffold = await accountingService.ensureClinicalScaffold(tenantId);
  const netRevenue = Number(Math.max(0, inv.totalAmount - inv.taxAmount).toFixed(2));
  const taxPortion = Number(Math.max(0, inv.taxAmount).toFixed(2));

  const lines = [
    {
      accountId: scaffold.arAccountId,
      debitAmount: Number(inv.totalAmount.toFixed(2)),
      creditAmount: 0,
      partyType: 'PATIENT' as const,
      partyId: inv.patientId,
      userRemark: `Invoice ${inv.invoiceNumber} receivable`,
    },
    ...(netRevenue > 0
      ? [{
          accountId: scaffold.revenueAccountId,
          debitAmount: 0,
          creditAmount: netRevenue,
          userRemark: `Clinical Revenue (${inv.invoiceNumber})`,
        }]
      : []),
    ...(taxPortion > 0
      ? [{
          accountId: scaffold.taxAccountId,
          debitAmount: 0,
          creditAmount: taxPortion,
          userRemark: `Tax / GST Liability (${inv.invoiceNumber})`,
        }]
      : []),
  ];

  await accountingService.createAndSubmitJournalEntry(tenantId, {
    voucherNo: `JE-${inv.invoiceNumber}`,
    postingDate: new Date().toISOString(),
    fiscalYearId: scaffold.fiscalYearId,
    userRemark: `Auto-posted clinical invoice ${inv.invoiceNumber}`,
    lines,
  });
}

/** Posts a balanced Cash/Bank vs Accounts Receivable entry on patient payment receipt. */
export async function autoPostPaymentJournal(
  accountingService: AccountingService,
  tenantId: string,
  invoiceNumber: string,
  patientId: string,
  paymentNumber: string,
  amount: number,
): Promise<void> {
  if (amount <= 0) return;
  const scaffold = await accountingService.ensureClinicalScaffold(tenantId);
  await accountingService.createAndSubmitJournalEntry(tenantId, {
    voucherNo: `JE-${paymentNumber}`,
    postingDate: new Date().toISOString(),
    fiscalYearId: scaffold.fiscalYearId,
    userRemark: `Auto-posted settlement for invoice ${invoiceNumber}`,
    lines: [
      {
        accountId: scaffold.cashAccountId,
        debitAmount: Number(amount.toFixed(2)),
        creditAmount: 0,
        userRemark: `Payment receipt ${paymentNumber}`,
      },
      {
        accountId: scaffold.arAccountId,
        debitAmount: 0,
        creditAmount: Number(amount.toFixed(2)),
        partyType: 'PATIENT',
        partyId: patientId,
        userRemark: `AR settlement (${invoiceNumber})`,
      },
    ],
  });
}

/** Renders a valid binary PDF invoice receipt using PDFKit. */
export async function buildInvoicePdfBuffer(inv: InvoiceRecord): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(18).text('Elovira Clinical Management System', { align: 'left' });
    doc.fontSize(11).text(`Tax Invoice #: ${inv.invoiceNumber}`);
    doc.text(`Status: ${inv.status} | Patient ID: ${inv.patientId}`);
    if (inv.patientName) doc.text(`Patient: ${inv.patientName}`);
    doc.moveDown();

    doc.fontSize(12).text('Line Items:', { underline: true });
    for (const item of inv.items || []) {
      doc.fontSize(10).text(
        `- ${item.description} (${item.itemType}) x${item.quantity} @ $${Number(item.unitPrice).toFixed(2)} = $${Number(item.amount).toFixed(2)}`,
      );
    }

    doc.moveDown();
    doc.fontSize(11).text(`Subtotal: $${Number(inv.subtotal).toFixed(2)}`);
    doc.text(`Discount: $${Number(inv.discountAmount).toFixed(2)}`);
    doc.text(`Tax / GST: $${Number(inv.taxAmount).toFixed(2)}`);
    doc.fontSize(13).text(`Total Payable: $${Number(inv.totalAmount).toFixed(2)}`);
    doc.fontSize(10).text(`Paid: $${Number(inv.paidAmount).toFixed(2)} | Balance: $${Number(inv.balanceAmount).toFixed(2)}`);
    doc.end();
  });
}
