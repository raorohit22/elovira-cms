/**
 * @fileoverview Domain Types & Interfaces for Bank Reconciliation & Automated Financial Statements
 * @module modules/banking/banking.types
 */

export interface BankAccountRecord {
  id: string;
  tenantId: string;
  accountName: string;
  bankName: string;
  accountNumber: string;
  glAccountId: string;
  currency: string;
  currentBalance: number;
  createdAt: Date;
}

export interface BankStatementLineRecord {
  id: string;
  tenantId: string;
  statementId: string;
  transactionDate: string;
  referenceNumber?: string;
  description?: string;
  amount: number; // positive = deposit, negative = withdrawal
  matchedVoucherNo?: string | null;
  isReconciled: boolean;
  reconciledAt?: Date | null;
}

export interface BankStatementRecord {
  id: string;
  tenantId: string;
  bankAccountId: string;
  statementDate: string;
  openingBalance: number;
  closingBalance: number;
  totalLines: number;
  status: 'IMPORTED' | 'RECONCILED' | 'PARTIALLY_RECONCILED';
  lines: BankStatementLineRecord[];
  createdAt: Date;
}

export interface BalanceSheetReport {
  fiscalYearId: string;
  asOfDate: string;
  assets: { accountId: string; accountName: string; balance: number }[];
  liabilities: { accountId: string; accountName: string; balance: number }[];
  equity: { accountId: string; accountName: string; balance: number }[];
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  netProfitOrLoss: number;
  isBalanced: boolean; // Assets === Liabilities + Equity + NetProfit
}

export interface ProfitAndLossReport {
  fiscalYearId: string;
  income: { accountId: string; accountName: string; balance: number }[];
  expenses: { accountId: string; accountName: string; balance: number }[];
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
}
