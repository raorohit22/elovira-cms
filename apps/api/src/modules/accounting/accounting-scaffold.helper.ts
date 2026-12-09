/**
 * @fileoverview Accounting Chart-of-Accounts & Fiscal Year Auto-Scaffolding Helper
 * @module modules/accounting/accounting-scaffold.helper
 */

import { DatabaseService } from '../../infrastructure/database/database.service';
import type { AccountingService } from './accounting.service';
import type { AccountRootType, FiscalYearRecord } from './accounting.types';

export interface ClinicalAccountsScaffold {
  fiscalYearId: string;
  cashAccountId: string;
  arAccountId: string;
  taxAccountId: string;
  revenueAccountId: string;
  expenseAccountId: string;
}

const DEFAULT_CLINICAL_ACCOUNTS: Array<{
  accountNumber: string;
  accountName: string;
  rootType: AccountRootType;
  key: keyof Omit<ClinicalAccountsScaffold, 'fiscalYearId'>;
}> = [
  { accountNumber: '1010', accountName: 'Cash & Bank - Clinical Reception', rootType: 'ASSET', key: 'cashAccountId' },
  { accountNumber: '1100', accountName: 'Accounts Receivable - Patients', rootType: 'ASSET', key: 'arAccountId' },
  { accountNumber: '2100', accountName: 'Output Tax / GST Payable', rootType: 'LIABILITY', key: 'taxAccountId' },
  { accountNumber: '4100', accountName: 'Clinical Services Revenue', rootType: 'INCOME', key: 'revenueAccountId' },
  { accountNumber: '5100', accountName: 'Clinical Operating Expenses', rootType: 'EXPENSE', key: 'expenseAccountId' },
];

/** Ensures an active Fiscal Year and standard Clinical Chart of Accounts exist for a tenant. */
export async function ensureClinicalAccountingScaffold(
  dbService: DatabaseService | undefined,
  accountingService: AccountingService,
  tenantId: string,
): Promise<ClinicalAccountsScaffold> {
  const year = new Date().getUTCFullYear();
  const fiscalYears = await listFiscalYearsForTenant(dbService, accountingService, tenantId);
  const now = new Date();
  let activeFy = fiscalYears.find((fy) => !fy.isClosed && fy.startDate <= now && fy.endDate >= now);
  if (!activeFy) {
    activeFy = await accountingService.createFiscalYear(tenantId, {
      yearName: `FY-${year}`,
      startDate: `${year}-01-01`,
      endDate: `${year}-12-31`,
    });
  }

  const existingAccounts = await accountingService.listAccounts(tenantId);
  const resolved: Partial<ClinicalAccountsScaffold> = { fiscalYearId: activeFy.id };

  for (const spec of DEFAULT_CLINICAL_ACCOUNTS) {
    const found = existingAccounts.find((a) => a.accountNumber === spec.accountNumber);
    if (found) {
      resolved[spec.key] = found.id;
    } else {
      const created = await accountingService.createAccount(tenantId, {
        accountNumber: spec.accountNumber,
        accountName: spec.accountName,
        rootType: spec.rootType,
      });
      resolved[spec.key] = created.id;
    }
  }

  return resolved as ClinicalAccountsScaffold;
}

export async function listFiscalYearsForTenant(
  dbService: DatabaseService | undefined,
  accountingService: AccountingService,
  tenantId: string,
): Promise<FiscalYearRecord[]> {
  if (dbService?.getPool?.()) {
    const res = await dbService.query<Record<string, unknown>>(
      `SELECT id, tenant_id, year_name, start_date, end_date, is_closed, created_at
       FROM acc_fiscal_years WHERE tenant_id = $1 ORDER BY start_date DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      tenantId: String(r.tenant_id),
      yearName: String(r.year_name),
      startDate: new Date(String(r.start_date)),
      endDate: new Date(String(r.end_date)),
      isClosed: Boolean(r.is_closed),
      createdAt: new Date(String(r.created_at)),
    }));
  }
  return accountingService.listMemoryFiscalYears(tenantId);
}
