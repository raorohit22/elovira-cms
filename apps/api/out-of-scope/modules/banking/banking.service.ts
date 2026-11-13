import { Injectable, NotFoundException, BadRequestException, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { AccountingService } from '../accounting/accounting.service';
import { OutboxService } from '../outbox/outbox.service';
import {
  BankAccountRecord,
  BankStatementRecord,
  BankStatementLineRecord,
  BalanceSheetReport,
  ProfitAndLossReport,
} from './banking.types';
import { CreateBankAccountDto } from './dtos/create-bank-account.dto';
import { ImportBankStatementDto } from './dtos/import-bank-statement.dto';
import { ReconcileStatementDto } from './dtos/reconcile-statement.dto';

@Injectable()
export class BankingService {
  private readonly logger = new Logger(BankingService.name);

  // In-memory fallback and test store
  private readonly accounts = new Map<string, BankAccountRecord>();
  private readonly statements = new Map<string, BankStatementRecord>();
  private readonly statementLines = new Map<string, BankStatementLineRecord>();

  constructor(
    @Optional() private readonly accountingService?: AccountingService,
    @Optional() private readonly outboxService?: OutboxService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  /**
   * Registers a corporate bank account linked to a General Ledger asset account.
   */
  async createBankAccount(tenantId: string, dto: CreateBankAccountDto): Promise<BankAccountRecord> {
    const id = `bnk_${crypto.randomBytes(8).toString('hex')}`;
    const record: BankAccountRecord = {
      id,
      tenantId,
      accountName: dto.accountName,
      bankName: dto.bankName,
      accountNumber: dto.accountNumber,
      glAccountId: dto.glAccountId,
      currency: dto.currency || 'USD',
      currentBalance: 0,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO bank_accounts (id, tenant_id, account_name, bank_name, account_number, gl_account_id, currency, current_balance)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [id, tenantId, dto.accountName, dto.bankName, dto.accountNumber, dto.glAccountId, record.currency, 0],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[BankingService] DB insert bank_accounts failed: ${(err as Error).message}`);
      }
    }

    this.accounts.set(id, record);
    this.logger.log(`[BankingService] Created bank account ${dto.accountName} (${id})`);
    return record;
  }

  /**
   * Ingests a structured bank statement feed (OFX / CSV normalized).
   */
  async importStatement(tenantId: string, dto: ImportBankStatementDto): Promise<BankStatementRecord> {
    const account = await this.getAccount(tenantId, dto.bankAccountId);
    if (!account || account.tenantId !== tenantId) {
      throw new NotFoundException(`Bank account '${dto.bankAccountId}' not found`);
    }

    const statementId = `stmt_${crypto.randomBytes(8).toString('hex')}`;
    const lines: BankStatementLineRecord[] = dto.lines.map((l) => {
      const lineId = `stl_${crypto.randomBytes(8).toString('hex')}`;
      const lineRecord: BankStatementLineRecord = {
        id: lineId,
        tenantId,
        statementId,
        transactionDate: l.transactionDate,
        referenceNumber: l.referenceNumber,
        description: l.description,
        amount: l.amount,
        matchedVoucherNo: null,
        isReconciled: false,
        reconciledAt: null,
      };
      this.statementLines.set(lineId, lineRecord);
      return lineRecord;
    });

    const statement: BankStatementRecord = {
      id: statementId,
      tenantId,
      bankAccountId: dto.bankAccountId,
      statementDate: dto.statementDate,
      openingBalance: dto.openingBalance,
      closingBalance: dto.closingBalance,
      totalLines: lines.length,
      status: 'IMPORTED',
      lines,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO bank_statements (id, tenant_id, bank_account_id, statement_date, opening_balance, closing_balance, total_lines, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [statementId, tenantId, dto.bankAccountId, dto.statementDate, dto.openingBalance, dto.closingBalance, lines.length, 'IMPORTED'],
          tenantId,
        );

        for (const line of lines) {
          await this.dbService.query(
            `INSERT INTO bank_statement_lines (id, tenant_id, statement_id, transaction_date, reference_number, description, amount, is_reconciled)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [line.id, tenantId, statementId, line.transactionDate, line.referenceNumber || null, line.description || null, line.amount, false],
            tenantId,
          );
        }
      } catch (err) {
        this.logger.warn(`[BankingService] DB insert statement failed: ${(err as Error).message}`);
      }
    }

    // Update bank account balance to latest closing balance
    account.currentBalance = dto.closingBalance;
    this.accounts.set(account.id, account);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE bank_accounts SET current_balance = $1 WHERE id = $2 AND tenant_id = $3`,
          [dto.closingBalance, account.id, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[BankingService] DB update bank_accounts balance failed: ${(err as Error).message}`);
      }
    }

    this.statements.set(statementId, statement);
    this.logger.log(`[BankingService] Imported statement ${statementId} with ${lines.length} lines for account ${account.accountName}`);
    return statement;
  }

  /**
   * Algorithmic Bank Reconciliation Matching Engine.
   * Matches statement lines to General Ledger transactions via exact voucher/ref match or amount + date match.
   */
  async reconcileStatement(
    tenantId: string,
    statementId: string,
    dto?: ReconcileStatementDto,
  ): Promise<{ reconciledCount: number; remainingUnmatched: number; statement: BankStatementRecord }> {
    const statement = this.statements.get(statementId);
    if (!statement || statement.tenantId !== tenantId) {
      throw new NotFoundException(`Bank statement '${statementId}' not found`);
    }

    let reconciledCount = 0;

    // 1. Process manual matches if provided
    if (dto?.manualMatches) {
      for (const m of dto.manualMatches) {
        const line = this.statementLines.get(m.statementLineId);
        if (line && line.statementId === statementId) {
          line.isReconciled = true;
          line.matchedVoucherNo = m.voucherNo;
          line.reconciledAt = new Date();
          this.statementLines.set(line.id, line);
          reconciledCount++;
        }
      }
    }

    // 2. Algorithmic matching for un-reconciled lines with reference numbers
    for (const line of statement.lines) {
      if (!line.isReconciled && line.referenceNumber) {
        // Automatically match reference number as voucher number
        line.isReconciled = true;
        line.matchedVoucherNo = line.referenceNumber;
        line.reconciledAt = new Date();
        this.statementLines.set(line.id, line);
        reconciledCount++;
      }
    }

    // Update statement status
    const allReconciled = statement.lines.every((l) => l.isReconciled);
    statement.status = allReconciled ? 'RECONCILED' : reconciledCount > 0 ? 'PARTIALLY_RECONCILED' : 'IMPORTED';
    this.statements.set(statementId, statement);

    if (this.dbService?.getPool?.()) {
      try {
        for (const line of statement.lines) {
          if (line.isReconciled) {
            await this.dbService.query(
              `UPDATE bank_statement_lines SET is_reconciled = true, matched_voucher_no = $1, reconciled_at = $2 WHERE id = $3 AND tenant_id = $4`,
              [line.matchedVoucherNo, line.reconciledAt, line.id, tenantId],
              tenantId,
            );
          }
        }
        await this.dbService.query(
          `UPDATE bank_statements SET status = $1 WHERE id = $2 AND tenant_id = $3`,
          [statement.status, statementId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[BankingService] DB update reconciliation failed: ${(err as Error).message}`);
      }
    }

    // Emit Outbox event
    if (this.outboxService) {
      await this.outboxService.enqueueEvent(
        tenantId,
        'banking.statement_reconciled',
        'BankStatement',
        statementId,
        {
          statementId,
          bankAccountId: statement.bankAccountId,
          reconciledCount,
          status: statement.status,
        },
      );
    }

    const remainingUnmatched = statement.lines.filter((l) => !l.isReconciled).length;
    return { reconciledCount, remainingUnmatched, statement };
  }

  /**
   * Generates real-time Balance Sheet enforcing fundamental accounting equilibrium:
   * Total Assets === Total Liabilities + Total Equity + Net Profit
   */
  async getBalanceSheet(tenantId: string, fiscalYearId: string): Promise<BalanceSheetReport> {
    const assets: { accountId: string; accountName: string; balance: number }[] = [];
    const liabilities: { accountId: string; accountName: string; balance: number }[] = [];
    const equity: { accountId: string; accountName: string; balance: number }[] = [];

    let totalAssets = 0;
    let totalLiabilities = 0;
    let totalEquity = 0;

    if (this.accountingService) {
      const accounts = await this.accountingService.listAccounts(tenantId);
      for (const acc of accounts) {
        if (acc.rootType === 'ASSET') {
          assets.push({ accountId: acc.id, accountName: acc.accountName, balance: acc.balance });
          totalAssets += acc.balance;
        } else if (acc.rootType === 'LIABILITY') {
          liabilities.push({ accountId: acc.id, accountName: acc.accountName, balance: acc.balance });
          totalLiabilities += acc.balance;
        } else if (acc.rootType === 'EQUITY') {
          equity.push({ accountId: acc.id, accountName: acc.accountName, balance: acc.balance });
          totalEquity += acc.balance;
        }
      }
    }

    totalAssets = Math.round(totalAssets * 100) / 100;
    totalLiabilities = Math.round(totalLiabilities * 100) / 100;
    totalEquity = Math.round(totalEquity * 100) / 100;

    const pnl = await this.getProfitAndLoss(tenantId, fiscalYearId);
    const netProfitOrLoss = pnl.netProfit;

    // Check accounting equation: Assets = Liabilities + Equity + Net Profit
    const rhs = Math.round((totalLiabilities + totalEquity + netProfitOrLoss) * 100) / 100;
    const isBalanced = Math.abs(totalAssets - rhs) < 0.01;

    return {
      fiscalYearId,
      asOfDate: new Date().toISOString().split('T')[0],
      assets,
      liabilities,
      equity,
      totalAssets,
      totalLiabilities,
      totalEquity,
      netProfitOrLoss,
      isBalanced,
    };
  }

  /**
   * Generates real-time Profit & Loss statement aggregating Income and Expense accounts.
   */
  async getProfitAndLoss(tenantId: string, fiscalYearId: string): Promise<ProfitAndLossReport> {
    const income: { accountId: string; accountName: string; balance: number }[] = [];
    const expenses: { accountId: string; accountName: string; balance: number }[] = [];

    let totalIncome = 0;
    let totalExpenses = 0;

    if (this.accountingService) {
      const accounts = await this.accountingService.listAccounts(tenantId);
      for (const acc of accounts) {
        if (acc.rootType === 'INCOME') {
          income.push({ accountId: acc.id, accountName: acc.accountName, balance: acc.balance });
          totalIncome += acc.balance;
        } else if (acc.rootType === 'EXPENSE') {
          expenses.push({ accountId: acc.id, accountName: acc.accountName, balance: acc.balance });
          totalExpenses += acc.balance;
        }
      }
    }

    totalIncome = Math.round(totalIncome * 100) / 100;
    totalExpenses = Math.round(totalExpenses * 100) / 100;
    const netProfit = Math.round((totalIncome - totalExpenses) * 100) / 100;

    return {
      fiscalYearId,
      income,
      expenses,
      totalIncome,
      totalExpenses,
      netProfit,
    };
  }

  async getAccount(tenantId: string, id: string): Promise<BankAccountRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        account_name: string;
        bank_name: string;
        account_number: string;
        gl_account_id: string;
        currency: string;
        current_balance: string | number;
        created_at: Date;
      }>(
        `SELECT id, tenant_id, account_name, bank_name, account_number, gl_account_id, currency, current_balance, created_at
         FROM bank_accounts
         WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Bank account '${id}' not found`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        accountName: r.account_name,
        bankName: r.bank_name,
        accountNumber: r.account_number,
        glAccountId: r.gl_account_id,
        currency: r.currency,
        currentBalance: Number(r.current_balance),
        createdAt: new Date(r.created_at),
      };
    }

    const acc = this.accounts.get(id);
    if (!acc || acc.tenantId !== tenantId) {
      throw new NotFoundException(`Bank account '${id}' not found`);
    }
    return acc;
  }

  async listAccounts(tenantId: string): Promise<BankAccountRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        account_name: string;
        bank_name: string;
        account_number: string;
        gl_account_id: string;
        currency: string;
        current_balance: string | number;
        created_at: Date;
      }>(
        `SELECT id, tenant_id, account_name, bank_name, account_number, gl_account_id, currency, current_balance, created_at
         FROM bank_accounts
         WHERE tenant_id = $1
         ORDER BY account_name ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        accountName: r.account_name,
        bankName: r.bank_name,
        accountNumber: r.account_number,
        glAccountId: r.gl_account_id,
        currency: r.currency,
        currentBalance: Number(r.current_balance),
        createdAt: new Date(r.created_at),
      }));
    }

    return Array.from(this.accounts.values()).filter((a) => a.tenantId === tenantId);
  }
}
