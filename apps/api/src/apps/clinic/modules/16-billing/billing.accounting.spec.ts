/**
 * @fileoverview Double-Entry General Ledger & Clinical Revenue Recognition Test
 * @module apps/clinic/modules/16-billing/billing.accounting.spec
 * @description
 * Verifies GAAP double-entry posting of patient invoices and cash payments
 * to General Ledger accounts via core AccountingService.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { AccountingService } from '../../../../modules/accounting/accounting.service';
import { BillingService } from './billing.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Double-Entry Accounting & General Ledger Integration', () => {
  let accountingService: AccountingService;
  let billingService: BillingService;
  let numberingService: NumberingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ClinicMemoryStore, AccountingService, NumberingService, BillingService],
    }).compile();

    accountingService = module.get<AccountingService>(AccountingService);
    billingService = module.get<BillingService>(BillingService);
    numberingService = module.get<NumberingService>(NumberingService);
  });

  it('should post balanced double-entry journal entry when clinical invoice is issued', async () => {
    const tenantId = 'tenant_clinic_acc_1';

    // 1. Setup fiscal year
    const fy = await accountingService.createFiscalYear(tenantId, {
      yearName: 'FY-2026',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
    });

    // 2. Setup Chart of Accounts
    const arAcc = await accountingService.createAccount(tenantId, {
      accountNumber: '1100',
      accountName: 'Accounts Receivable - Patients',
      rootType: 'ASSET',
    });

    const revAcc = await accountingService.createAccount(tenantId, {
      accountNumber: '4100',
      accountName: 'OPD Clinical Services Revenue',
      rootType: 'INCOME',
    });

    const cashAcc = await accountingService.createAccount(tenantId, {
      accountNumber: '1010',
      accountName: 'Cash on Hand - Reception',
      rootType: 'ASSET',
    });

    // 3. Issue clinical invoice
    const inv = await billingService.createInvoice(tenantId, {
      patientId: 'pat_gl_01',
      items: [
        {
          itemType: 'CONSULTATION',
          itemCode: 'OPD_SPECIALIST',
          description: 'Specialist Consultation',
          quantity: 1,
          unitPrice: 250,
        },
      ],
    });

    // 4. Post Invoice to General Ledger
    const invoiceJe = await billingService.postInvoiceToGeneralLedger(tenantId, inv.id, fy.id, {
      arAccountId: arAcc.id,
      revenueAccountId: revAcc.id,
    });

    expect(invoiceJe).toBeDefined();
    expect(invoiceJe?.status).toBe('SUBMITTED');
    expect(invoiceJe?.totalDebit).toBe(250);
    expect(invoiceJe?.totalCredit).toBe(250);
    expect(invoiceJe?.lines.length).toBe(2);

    // 5. Record Payment & Post to General Ledger
    const payment = await billingService.recordPayment(tenantId, inv.id, {
      amount: 250,
      paymentMethod: 'CASH',
    });

    const paymentJe = await billingService.postPaymentToGeneralLedger(
      tenantId,
      inv.id,
      payment.paymentNumber,
      250,
      fy.id,
      {
        cashAccountId: cashAcc.id,
        arAccountId: arAcc.id,
      },
    );

    expect(paymentJe).toBeDefined();
    expect(paymentJe?.status).toBe('SUBMITTED');
    expect(paymentJe?.totalDebit).toBe(250);
    expect(paymentJe?.totalCredit).toBe(250);

    // 6. Verify Trial Balance
    const tb = await accountingService.getTrialBalance(tenantId, fy.id);
    expect(tb.totalDebits).toBe(500);
    expect(tb.totalCredits).toBe(500);
    expect(tb.isBalanced).toBe(true);
  });
});
