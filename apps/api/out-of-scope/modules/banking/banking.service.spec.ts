import { Test, TestingModule } from '@nestjs/testing';
import { BankingService } from './banking.service';
import { AccountingService } from '../accounting/accounting.service';
import { OutboxService } from '../outbox/outbox.service';

describe('BankingService (Reconciliation & Financial Statements)', () => {
  let service: BankingService;
  let mockAccountingService: any;
  let mockOutboxService: any;

  const tenantId = 'tenant_banking_test';

  beforeEach(async () => {
    mockAccountingService = {
      listAccounts: jest.fn().mockResolvedValue([
        { id: 'acc_cash', accountName: 'Cash at Bank', rootType: 'ASSET', balance: 15000 },
        { id: 'acc_ap', accountName: 'Trade Payables', rootType: 'LIABILITY', balance: 5000 },
        { id: 'acc_equity', accountName: 'Owner Equity', rootType: 'EQUITY', balance: 6000 },
        { id: 'acc_rev', accountName: 'Consulting Revenue', rootType: 'INCOME', balance: 8000 },
        { id: 'acc_exp', accountName: 'Office Expenses', rootType: 'EXPENSE', balance: 4000 },
      ]),
    };

    mockOutboxService = {
      enqueueEvent: jest.fn().mockResolvedValue({ id: 'ob_01', status: 'PENDING' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BankingService,
        { provide: AccountingService, useValue: mockAccountingService },
        { provide: OutboxService, useValue: mockOutboxService },
      ],
    }).compile();

    service = module.get<BankingService>(BankingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create corporate bank account, import statement lines, and perform reconciliation matching', async () => {
    // 1. Create bank account
    const bnk = await service.createBankAccount(tenantId, {
      accountName: 'Operating Checking Account',
      bankName: 'Silicon Valley Commercial Bank',
      accountNumber: 'US-CHECKING-994411',
      glAccountId: 'acc_cash',
      currency: 'USD',
    });

    expect(bnk.id).toBeDefined();
    expect(bnk.accountName).toBe('Operating Checking Account');

    // 2. Ingest bank statement feed
    const stmt = await service.importStatement(tenantId, {
      bankAccountId: bnk.id,
      statementDate: '2026-10-17',
      openingBalance: 10000,
      closingBalance: 15000,
      lines: [
        {
          transactionDate: '2026-10-15',
          referenceNumber: 'JV-REC-001',
          description: 'Client payment wire transfer',
          amount: 5000,
        },
        {
          transactionDate: '2026-10-16',
          referenceNumber: 'JV-EXP-002',
          description: 'Software vendor subscription',
          amount: -500,
        },
      ],
    });

    expect(stmt.id).toBeDefined();
    expect(stmt.lines.length).toBe(2);
    expect(stmt.status).toBe('IMPORTED');

    // Verify account balance updated
    const updatedAccount = await service.getAccount(tenantId, bnk.id);
    expect(updatedAccount.currentBalance).toBe(15000);

    // 3. Reconcile statement lines
    const recon = await service.reconcileStatement(tenantId, stmt.id);
    expect(recon.reconciledCount).toBe(2);
    expect(recon.remainingUnmatched).toBe(0);
    expect(recon.statement.status).toBe('RECONCILED');

    // Verify Outbox domain event emitted
    expect(mockOutboxService.enqueueEvent).toHaveBeenCalledWith(
      tenantId,
      'banking.statement_reconciled',
      'BankStatement',
      stmt.id,
      expect.objectContaining({
        statementId: stmt.id,
        reconciledCount: 2,
        status: 'RECONCILED',
      }),
    );
  });

  it('should generate real-time Profit & Loss and balanced Balance Sheet from General Ledger', async () => {
    const fyId = 'fy_2026';

    // 1. Generate P&L
    // Income: $8000, Expense: $4000 -> Net Profit = $4000
    const pnl = await service.getProfitAndLoss(tenantId, fyId);
    expect(pnl.totalIncome).toBe(8000);
    expect(pnl.totalExpenses).toBe(4000);
    expect(pnl.netProfit).toBe(4000);

    // 2. Generate Balance Sheet
    // Assets = $15,000
    // Liabilities ($5,000) + Equity ($6,000) + Net Profit ($4,000) = $15,000
    // Equation holds: Assets === Liabilities + Equity + Net Profit
    const bs = await service.getBalanceSheet(tenantId, fyId);
    expect(bs.totalAssets).toBe(15000);
    expect(bs.totalLiabilities).toBe(5000);
    expect(bs.totalEquity).toBe(6000);
    expect(bs.netProfitOrLoss).toBe(4000);
    expect(bs.isBalanced).toBe(true);
  });
});
