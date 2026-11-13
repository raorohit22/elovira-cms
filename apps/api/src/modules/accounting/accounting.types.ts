/**
 * @fileoverview Domain Types & Interfaces for Accounting & General Ledger Module (Wave 1.3)
 * @module modules/accounting/accounting.types
 * @description
 * Defines double-entry accounting models, hierarchical Chart of Accounts (COA),
 * fiscal year period locking, multi-line journal entries, and immutable GL ledger entries.
 */

export type AccountRootType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE';
export type JournalEntryStatus = 'DRAFT' | 'SUBMITTED' | 'CANCELLED';

export interface AccountRecord {
  id: string;
  tenantId: string;
  accountNumber: string;
  accountName: string;
  rootType: AccountRootType;
  parentAccountId?: string | null;
  isGroup: boolean;
  currency: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FiscalYearRecord {
  id: string;
  tenantId: string;
  yearName: string; // e.g. "FY-2026"
  startDate: Date;
  endDate: Date;
  isClosed: boolean;
  createdAt: Date;
}

export interface JournalEntryLineRecord {
  id: string;
  tenantId?: string;
  journalEntryId: string;
  accountId: string;
  partyType?: string | null;
  partyId?: string | null;
  debitAmount: number;
  creditAmount: number;
  userRemark?: string | null;
}

export interface JournalEntryRecord {
  id: string;
  tenantId: string;
  voucherNo: string;
  postingDate: Date;
  fiscalYearId: string;
  status: JournalEntryStatus;
  userRemark?: string | null;
  totalDebit: number;
  totalCredit: number;
  reversalOfVoucherNo?: string | null;
  lines: JournalEntryLineRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface GeneralLedgerEntryRecord {
  id: string;
  tenantId: string;
  postingDate: Date;
  accountId: string;
  voucherType: string;
  voucherNo: string;
  debit: number;
  credit: number;
  fiscalYearId: string;
  isCancelled: boolean;
  createdAt: Date;
}

export interface TrialBalanceReport {
  fiscalYearId: string;
  accounts: {
    accountId: string;
    accountNumber: string;
    accountName: string;
    rootType: AccountRootType;
    totalDebit: number;
    totalCredit: number;
    netBalance: number;
  }[];
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
}
