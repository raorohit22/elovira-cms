import { Test, TestingModule } from '@nestjs/testing';
import { AccountingService } from './accounting.service';
import { BadRequestException } from '@nestjs/common';

describe('AccountingService (Wave 1.3 - Double-Entry GL & Period Closing)', () => {
  let service: AccountingService;
  const tenantId = 'tenant_acc_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AccountingService],
    }).compile();

    service = module.get<AccountingService>(AccountingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Double-Entry Balance & Fiscal Period Locks', () => {
    it('should submit balanced Journal Entry, post GL records, and balance Trial Balance', async () => {
      // 1. Create Fiscal Year (2026)
      const fy = await service.createFiscalYear(tenantId, {
        yearName: 'FY-2026',
        startDate: '2026-01-01T00:00:00.000Z',
        endDate: '2026-12-31T23:59:59.999Z',
      });

      // 2. Create Accounts: Cash (Asset) and Sales Revenue (Income)
      const cashAcc = await service.createAccount(tenantId, {
        accountNumber: '1110',
        accountName: 'Operating Cash',
        rootType: 'ASSET',
      });

      const revenueAcc = await service.createAccount(tenantId, {
        accountNumber: '4110',
        accountName: 'Sales Revenue',
        rootType: 'INCOME',
      });

      // 3. Post Balanced Journal Entry: Debit Cash $500, Credit Revenue $500
      const je = await service.createAndSubmitJournalEntry(tenantId, {
        voucherNo: 'JE-2026-001',
        postingDate: '2026-05-15T10:00:00.000Z',
        fiscalYearId: fy.id,
        userRemark: 'Cash Sale of Goods',
        lines: [
          { accountId: cashAcc.id, debitAmount: 500, creditAmount: 0 },
          { accountId: revenueAcc.id, debitAmount: 0, creditAmount: 500 },
        ],
      });

      expect(je.status).toBe('SUBMITTED');
      expect(je.totalDebit).toBe(500);
      expect(je.totalCredit).toBe(500);

      // Verify account balances
      const updatedCash = await service.getAccount(tenantId, cashAcc.id);
      expect(updatedCash.balance).toBe(500);

      const updatedRev = await service.getAccount(tenantId, revenueAcc.id);
      expect(updatedRev.balance).toBe(500);

      // Verify Trial Balance
      const trialBalance = await service.getTrialBalance(tenantId, fy.id);
      expect(trialBalance.isBalanced).toBe(true);
      expect(trialBalance.totalDebits).toBe(500);
      expect(trialBalance.totalCredits).toBe(500);
    });

    it('should reject unbalanced Journal Entry violating double-entry invariant', async () => {
      const fy = await service.createFiscalYear(tenantId, {
        yearName: 'FY-2027',
        startDate: '2027-01-01T00:00:00.000Z',
        endDate: '2027-12-31T23:59:59.999Z',
      });

      const acc1 = await service.createAccount(tenantId, {
        accountNumber: '1120',
        accountName: 'Bank Account',
        rootType: 'ASSET',
      });

      const acc2 = await service.createAccount(tenantId, {
        accountNumber: '5110',
        accountName: 'Office Expense',
        rootType: 'EXPENSE',
      });

      // Attempt unbalanced entry: Debit $200, Credit $150
      await expect(
        service.createAndSubmitJournalEntry(tenantId, {
          voucherNo: 'JE-UNBALANCED',
          postingDate: '2027-02-01T00:00:00.000Z',
          fiscalYearId: fy.id,
          lines: [
            { accountId: acc2.id, debitAmount: 200, creditAmount: 0 },
            { accountId: acc1.id, debitAmount: 0, creditAmount: 150 },
          ],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject posting to closed fiscal year', async () => {
      const fy = await service.createFiscalYear(tenantId, {
        yearName: 'FY-2025',
        startDate: '2025-01-01T00:00:00.000Z',
        endDate: '2025-12-31T23:59:59.999Z',
      });

      await service.closeFiscalYear(tenantId, fy.id);

      const acc1 = await service.createAccount(tenantId, {
        accountNumber: '1130',
        accountName: 'Cash',
        rootType: 'ASSET',
      });
      const acc2 = await service.createAccount(tenantId, {
        accountNumber: '4120',
        accountName: 'Revenue',
        rootType: 'INCOME',
      });

      await expect(
        service.createAndSubmitJournalEntry(tenantId, {
          voucherNo: 'JE-CLOSED',
          postingDate: '2025-06-01T00:00:00.000Z',
          fiscalYearId: fy.id,
          lines: [
            { accountId: acc1.id, debitAmount: 100, creditAmount: 0 },
            { accountId: acc2.id, debitAmount: 0, creditAmount: 100 },
          ],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should cancel journal entry by issuing an exact offsetting reversal', async () => {
      const fy = await service.createFiscalYear(tenantId, {
        yearName: 'FY-2028',
        startDate: '2028-01-01T00:00:00.000Z',
        endDate: '2028-12-31T23:59:59.999Z',
      });

      const acc1 = await service.createAccount(tenantId, {
        accountNumber: '1140',
        accountName: 'Petty Cash',
        rootType: 'ASSET',
      });
      const acc2 = await service.createAccount(tenantId, {
        accountNumber: '5120',
        accountName: 'Travel Expense',
        rootType: 'EXPENSE',
      });

      const je = await service.createAndSubmitJournalEntry(tenantId, {
        voucherNo: 'JE-REV-TEST',
        postingDate: '2028-03-01T00:00:00.000Z',
        fiscalYearId: fy.id,
        lines: [
          { accountId: acc2.id, debitAmount: 300, creditAmount: 0 },
          { accountId: acc1.id, debitAmount: 0, creditAmount: 300 },
        ],
      });

      // Reverse the transaction
      const rev = await service.cancelAndReverseJournalEntry(tenantId, je.voucherNo, 'Correction of accidental booking');
      expect(rev.status).toBe('SUBMITTED');
      expect(rev.voucherNo).toBe('REV-JE-REV-TEST');

      // Net balances should now be 0
      const acc1Updated = await service.getAccount(tenantId, acc1.id);
      expect(acc1Updated.balance).toBe(0);

      const acc2Updated = await service.getAccount(tenantId, acc2.id);
      expect(acc2Updated.balance).toBe(0);
    });
  });
});
