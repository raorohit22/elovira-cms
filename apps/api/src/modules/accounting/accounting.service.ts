/**
 * @fileoverview Accounting & General Ledger Service (Wave 1.3)
 * @module modules/accounting/accounting.service
 * @description
 * GAAP/IFRS compliant double-entry accounting engine:
 * - Mathematical Double-Entry Invariant: |sum(Debit) - sum(Credit)| <= 0.001
 * - Fiscal Year period locking prevents posting to closed books
 * - Immutable General Ledger entries (Reversal transactions only)
 * - Real-time Trial Balance report calculation
 * - Dual persistence: PostgreSQL Row-Level Security as production source of truth + in-memory test doubles
 */

import { Injectable, Logger, ConflictException, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import {
  AccountRecord,
  FiscalYearRecord,
  JournalEntryRecord,
  JournalEntryLineRecord,
  GeneralLedgerEntryRecord,
  TrialBalanceReport,
} from './accounting.types';
import { CreateAccountDto } from './dtos/create-account.dto';
import { CreateFiscalYearDto } from './dtos/create-fiscal-year.dto';
import { CreateJournalEntryDto } from './dtos/create-journal-entry.dto';
import {
  ClinicalAccountsScaffold,
  ensureClinicalAccountingScaffold,
  listFiscalYearsForTenant,
} from './accounting-scaffold.helper';

@Injectable()
export class AccountingService {
  private readonly logger = new Logger(AccountingService.name);

  // In-memory tenant caches for fast balances & unit test execution
  private readonly accounts = new Map<string, AccountRecord>(); // key: id
  private readonly fiscalYears = new Map<string, FiscalYearRecord>(); // key: id
  private readonly journalEntries = new Map<string, JournalEntryRecord>(); // key: id
  private readonly glEntries = new Map<string, GeneralLedgerEntryRecord>(); // key: id

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // ==========================================================================
  // Fiscal Year
  // ==========================================================================

  async createFiscalYear(tenantId: string, dto: CreateFiscalYearDto): Promise<FiscalYearRecord> {
    const yearName = dto.yearName.trim();
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);

    if (start >= end) {
      throw new BadRequestException('Fiscal year startDate must be strictly before endDate');
    }

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        `SELECT id FROM acc_fiscal_years WHERE tenant_id = $1 AND year_name = $2`,
        [tenantId, yearName],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Fiscal year '${yearName}' already exists for tenant ${tenantId}`);
      }
    } else {
      for (const fy of this.fiscalYears.values()) {
        if (fy.tenantId === tenantId && fy.yearName === yearName) {
          throw new ConflictException(`Fiscal year '${yearName}' already exists for tenant ${tenantId}`);
        }
      }
    }

    const id = `fy_${crypto.randomBytes(8).toString('hex')}`;
    const record: FiscalYearRecord = {
      id,
      tenantId,
      yearName,
      startDate: start,
      endDate: end,
      isClosed: false,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO acc_fiscal_years (id, tenant_id, year_name, start_date, end_date, is_closed, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [id, tenantId, record.yearName, record.startDate, record.endDate, record.isClosed, record.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[AccountingService] DB insert acc_fiscal_years failed: ${(err as Error).message}`);
      }
    }

    this.fiscalYears.set(id, record);
    this.logger.log(`[AccountingService] Created Fiscal Year '${record.yearName}' for tenant: ${tenantId}`);
    return record;
  }

  async closeFiscalYear(tenantId: string, fiscalYearId: string): Promise<FiscalYearRecord> {
    const fy = await this.getFiscalYear(tenantId, fiscalYearId);
    fy.isClosed = true;

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE acc_fiscal_years SET is_closed = true WHERE id = $1 AND tenant_id = $2`,
          [fiscalYearId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[AccountingService] DB update acc_fiscal_years failed: ${(err as Error).message}`);
      }
    }

    this.logger.log(`[AccountingService] Closed Fiscal Year '${fy.yearName}' for tenant: ${tenantId}`);
    return fy;
  }

  async getFiscalYear(tenantId: string, fiscalYearId: string): Promise<FiscalYearRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        year_name: string;
        start_date: Date;
        end_date: Date;
        is_closed: boolean;
        created_at: Date;
      }>(
        `SELECT id, tenant_id, year_name, start_date, end_date, is_closed, created_at
         FROM acc_fiscal_years
         WHERE id = $1 AND tenant_id = $2`,
        [fiscalYearId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Fiscal year '${fiscalYearId}' not found for tenant ${tenantId}`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        yearName: r.year_name,
        startDate: new Date(r.start_date),
        endDate: new Date(r.end_date),
        isClosed: r.is_closed,
        createdAt: new Date(r.created_at),
      };
    }

    const fy = this.fiscalYears.get(fiscalYearId);
    if (!fy || fy.tenantId !== tenantId) {
      throw new NotFoundException(`Fiscal year '${fiscalYearId}' not found for tenant ${tenantId}`);
    }
    return fy;
  }

  // ==========================================================================
  // Chart of Accounts
  // ==========================================================================

  async createAccount(tenantId: string, dto: CreateAccountDto): Promise<AccountRecord> {
    const accNumber = dto.accountNumber.trim();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        `SELECT id FROM acc_accounts WHERE tenant_id = $1 AND account_number = $2`,
        [tenantId, accNumber],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Account number '${accNumber}' already exists for tenant ${tenantId}`);
      }
      if (dto.parentAccountId) {
        const parent = await this.dbService.query<{ id: string; is_group: boolean }>(
          `SELECT id, is_group FROM acc_accounts WHERE id = $1 AND tenant_id = $2`,
          [dto.parentAccountId, tenantId],
          tenantId,
        );
        if (parent.rows.length === 0) {
          throw new NotFoundException(`Parent account '${dto.parentAccountId}' not found`);
        }
        if (!parent.rows[0].is_group) {
          throw new BadRequestException(`Parent account '${dto.parentAccountId}' must be a group account`);
        }
      }
    } else {
      for (const a of this.accounts.values()) {
        if (a.tenantId === tenantId && a.accountNumber === accNumber) {
          throw new ConflictException(`Account number '${accNumber}' already exists for tenant ${tenantId}`);
        }
      }
      if (dto.parentAccountId) {
        const parent = this.accounts.get(dto.parentAccountId);
        if (!parent || parent.tenantId !== tenantId) {
          throw new NotFoundException(`Parent account '${dto.parentAccountId}' not found`);
        }
        if (!parent.isGroup) {
          throw new BadRequestException(`Parent account '${parent.accountNumber}' must be a group account`);
        }
      }
    }

    const id = `acc_${crypto.randomBytes(8).toString('hex')}`;
    const record: AccountRecord = {
      id,
      tenantId,
      accountNumber: accNumber,
      accountName: dto.accountName.trim(),
      rootType: dto.rootType,
      parentAccountId: dto.parentAccountId || null,
      isGroup: dto.isGroup ?? false,
      currency: dto.currency || 'USD',
      balance: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO acc_accounts (id, tenant_id, account_number, account_name, root_type, parent_account_id, is_group, currency, balance, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [id, tenantId, record.accountNumber, record.accountName, record.rootType, record.parentAccountId, record.isGroup, record.currency, record.balance, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[AccountingService] DB insert acc_accounts failed: ${(err as Error).message}`);
      }
    }

    this.accounts.set(id, record);
    this.logger.log(`[AccountingService] Created Account '${record.accountNumber}' (${record.accountName}) for tenant: ${tenantId}`);
    return record;
  }

  async getAccount(tenantId: string, accountId: string): Promise<AccountRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        account_number: string;
        account_name: string;
        root_type: any;
        parent_account_id: string | null;
        is_group: boolean;
        currency: string;
        balance: string | number;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, account_number, account_name, root_type, parent_account_id, is_group, currency, balance, created_at, updated_at
         FROM acc_accounts
         WHERE id = $1 AND tenant_id = $2`,
        [accountId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Account '${accountId}' not found for tenant ${tenantId}`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        accountNumber: r.account_number,
        accountName: r.account_name,
        rootType: r.root_type,
        parentAccountId: r.parent_account_id,
        isGroup: r.is_group,
        currency: r.currency,
        balance: Number(r.balance),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const acc = this.accounts.get(accountId);
    if (!acc || acc.tenantId !== tenantId) {
      throw new NotFoundException(`Account '${accountId}' not found for tenant ${tenantId}`);
    }
    return acc;
  }

  async listAccounts(tenantId: string): Promise<AccountRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        account_number: string;
        account_name: string;
        root_type: any;
        parent_account_id: string | null;
        is_group: boolean;
        currency: string;
        balance: string | number;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, account_number, account_name, root_type, parent_account_id, is_group, currency, balance, created_at, updated_at
         FROM acc_accounts
         WHERE tenant_id = $1
         ORDER BY account_number ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        accountNumber: r.account_number,
        accountName: r.account_name,
        rootType: r.root_type,
        parentAccountId: r.parent_account_id,
        isGroup: r.is_group,
        currency: r.currency,
        balance: Number(r.balance),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.accounts.values()).filter((a) => a.tenantId === tenantId);
  }

  // ==========================================================================
  // Double-Entry Journal Entry Posting
  // ==========================================================================

  async createAndSubmitJournalEntry(tenantId: string, dto: CreateJournalEntryDto): Promise<JournalEntryRecord> {
    // 1. Verify Fiscal Year
    const fy = await this.getFiscalYear(tenantId, dto.fiscalYearId);
    if (fy.isClosed) {
      throw new BadRequestException(`Cannot post journal entry: Fiscal year '${fy.yearName}' is CLOSED`);
    }

    const postingDate = new Date(dto.postingDate);
    if (postingDate < fy.startDate || postingDate > fy.endDate) {
      throw new BadRequestException(
        `Posting date ${postingDate.toISOString().slice(0, 10)} is outside fiscal year '${fy.yearName}' range (${fy.startDate.toISOString().slice(0, 10)} to ${fy.endDate.toISOString().slice(0, 10)})`
      );
    }

    // 1b. Check duplicate voucherNo against DB
    if (this.dbService?.getPool?.()) {
      const dupVoucher = await this.dbService.query<{ id: string }>(
        `SELECT id FROM acc_journal_entries WHERE tenant_id = $1 AND voucher_no = $2`,
        [tenantId, dto.voucherNo.trim()],
        tenantId,
      );
      if (dupVoucher.rows.length > 0) {
        throw new ConflictException(`Voucher number '${dto.voucherNo.trim()}' already exists for tenant ${tenantId}`);
      }
    } else {
      for (const je of this.journalEntries.values()) {
        if (je.tenantId === tenantId && je.voucherNo === dto.voucherNo.trim()) {
          throw new ConflictException(`Voucher number '${dto.voucherNo.trim()}' already exists for tenant ${tenantId}`);
        }
      }
    }

    // 2. Validate Lines & Compute Double-Entry Sums
    if (!dto.lines || dto.lines.length < 2) {
      throw new BadRequestException('A Journal Entry must contain at least 2 lines (at least one Debit and one Credit)');
    }

    let totalDebit = 0;
    let totalCredit = 0;
    const validatedLines: JournalEntryLineRecord[] = [];
    const jeId = `je_${crypto.randomBytes(8).toString('hex')}`;

    for (const line of dto.lines) {
      const acc = await this.getAccount(tenantId, line.accountId);
      if (acc.isGroup) {
        throw new BadRequestException(`Cannot post to group account '${acc.accountNumber}'`);
      }

      if (line.debitAmount > 0 && line.creditAmount > 0) {
        throw new BadRequestException(`Account '${acc.accountNumber}' cannot have both Debit and Credit amounts on the same line`);
      }

      totalDebit += line.debitAmount;
      totalCredit += line.creditAmount;

      validatedLines.push({
        id: `jel_${crypto.randomBytes(6).toString('hex')}`,
        tenantId,
        journalEntryId: jeId,
        accountId: acc.id,
        partyType: line.partyType || null,
        partyId: line.partyId || null,
        debitAmount: line.debitAmount,
        creditAmount: line.creditAmount,
        userRemark: line.userRemark || null,
      });
    }

    // 3. Enforce Double-Entry Balance Invariant: |Debit - Credit| <= 0.001
    const diff = Math.abs(totalDebit - totalCredit);
    if (diff > 0.001) {
      throw new BadRequestException(
        `Double-entry balance violation: Total Debits (${totalDebit.toFixed(2)}) must equal Total Credits (${totalCredit.toFixed(2)}). Discrepancy: ${diff.toFixed(4)}`
      );
    }

    const now = new Date();
    const journalEntry: JournalEntryRecord = {
      id: jeId,
      tenantId,
      voucherNo: dto.voucherNo.trim(),
      postingDate,
      fiscalYearId: fy.id,
      status: 'SUBMITTED',
      userRemark: dto.userRemark || null,
      totalDebit: Number(totalDebit.toFixed(2)),
      totalCredit: Number(totalCredit.toFixed(2)),
      lines: validatedLines,
      createdAt: now,
      updatedAt: now,
    };

    // 4. Post Immutable General Ledger Entries and update Account Balances
    const glList: GeneralLedgerEntryRecord[] = [];
    for (const line of validatedLines) {
      const glId = `gl_${crypto.randomBytes(8).toString('hex')}`;
      const glRecord: GeneralLedgerEntryRecord = {
        id: glId,
        tenantId,
        postingDate,
        accountId: line.accountId,
        voucherType: 'Journal Entry',
        voucherNo: journalEntry.voucherNo,
        debit: line.debitAmount,
        credit: line.creditAmount,
        fiscalYearId: fy.id,
        isCancelled: false,
        createdAt: now,
      };

      this.glEntries.set(glId, glRecord);
      glList.push(glRecord);

      // In-memory balance update for test double
      const acc = this.accounts.get(line.accountId);
      if (acc) {
        if (acc.rootType === 'ASSET' || acc.rootType === 'EXPENSE') {
          acc.balance += (line.debitAmount - line.creditAmount);
        } else {
          acc.balance += (line.creditAmount - line.debitAmount);
        }
        acc.balance = Number(acc.balance.toFixed(2));
      }
    }

    // 5. Persist to DB if connected
    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO acc_journal_entries (id, tenant_id, voucher_no, posting_date, fiscal_year_id, status, total_debit, total_credit, user_remark, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [journalEntry.id, tenantId, journalEntry.voucherNo, journalEntry.postingDate, journalEntry.fiscalYearId, journalEntry.status, journalEntry.totalDebit, journalEntry.totalCredit, journalEntry.userRemark, now, now],
          tenantId,
        );

        for (const line of validatedLines) {
          await this.dbService.query(
            `INSERT INTO acc_journal_entry_lines (id, tenant_id, journal_entry_id, account_id, party_type, party_id, debit_amount, credit_amount, user_remark)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [line.id, tenantId, line.journalEntryId, line.accountId, line.partyType, line.partyId, line.debitAmount, line.creditAmount, line.userRemark],
            tenantId,
          );
        }

        for (const gl of glList) {
          await this.dbService.query(
            `INSERT INTO acc_gl_entries (id, tenant_id, posting_date, account_id, voucher_type, voucher_no, debit, credit, fiscal_year_id, is_cancelled, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
            [gl.id, tenantId, gl.postingDate, gl.accountId, gl.voucherType, gl.voucherNo, gl.debit, gl.credit, gl.fiscalYearId, gl.isCancelled, gl.createdAt],
            tenantId,
          );

          // Update PostgreSQL account balance
          const acc = await this.getAccount(tenantId, gl.accountId);
          const delta = (acc.rootType === 'ASSET' || acc.rootType === 'EXPENSE')
            ? (gl.debit - gl.credit)
            : (gl.credit - gl.debit);

          await this.dbService.query(
            `UPDATE acc_accounts SET balance = balance + $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3`,
            [delta, acc.id, tenantId],
            tenantId,
          );
        }
      } catch (err) {
        this.logger.warn(`[AccountingService] DB insert acc_journal_entries failed: ${(err as Error).message}`);
      }
    }

    this.journalEntries.set(jeId, journalEntry);
    this.logger.log(`[AccountingService] Submitted Journal Entry '${journalEntry.voucherNo}' (Balance: ${journalEntry.totalDebit}) for tenant: ${tenantId}`);
    return journalEntry;
  }

  // ==========================================================================
  // Reversal Entry (Cancellation with Offsetting Ledger Entries)
  // ==========================================================================

  async cancelAndReverseJournalEntry(tenantId: string, voucherNo: string, reversalRemark: string): Promise<JournalEntryRecord> {
    if (this.dbService?.getPool?.()) {
      const jeRes = await this.dbService.query<{
        id: string;
        tenant_id: string;
        voucher_no: string;
        posting_date: Date;
        fiscal_year_id: string;
        status: any;
        total_debit: string | number;
        total_credit: string | number;
        user_remark: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, voucher_no, posting_date, fiscal_year_id, status, total_debit, total_credit, user_remark, created_at, updated_at
         FROM acc_journal_entries
         WHERE tenant_id = $1 AND voucher_no = $2`,
        [tenantId, voucherNo],
        tenantId,
      );

      if (jeRes.rows.length === 0) {
        throw new NotFoundException(`Journal entry '${voucherNo}' not found for tenant ${tenantId}`);
      }

      const jeRow = jeRes.rows[0];
      if (jeRow.status === 'CANCELLED') {
        throw new BadRequestException(`Journal entry '${voucherNo}' is already cancelled`);
      }

      const linesRes = await this.dbService.query<{
        id: string;
        journal_entry_id: string;
        account_id: string;
        party_type: string | null;
        party_id: string | null;
        debit_amount: string | number;
        credit_amount: string | number;
        user_remark: string | null;
      }>(
        `SELECT id, journal_entry_id, account_id, party_type, party_id, debit_amount, credit_amount, user_remark
         FROM acc_journal_entry_lines
         WHERE tenant_id = $1 AND journal_entry_id = $2`,
        [tenantId, jeRow.id],
        tenantId,
      );

      const reversalLines: CreateJournalEntryDto['lines'] = linesRes.rows.map((l) => ({
        accountId: l.account_id,
        debitAmount: Number(l.credit_amount),
        creditAmount: Number(l.debit_amount),
        userRemark: `Reversal of line ${l.id}: ${reversalRemark}`,
      }));

      const reversal = await this.createAndSubmitJournalEntry(tenantId, {
        voucherNo: `REV-${jeRow.voucher_no}`,
        postingDate: new Date(jeRow.posting_date).toISOString(),
        fiscalYearId: jeRow.fiscal_year_id,
        userRemark: `Reversal of ${jeRow.voucher_no}: ${reversalRemark}`,
        lines: reversalLines,
      });

      await this.dbService.query(
        `UPDATE acc_journal_entries SET status = 'CANCELLED', updated_at = NOW() WHERE id = $1 AND tenant_id = $2`,
        [jeRow.id, tenantId],
        tenantId,
      );

      return reversal;
    }

    let original: JournalEntryRecord | undefined;
    for (const je of this.journalEntries.values()) {
      if (je.tenantId === tenantId && je.voucherNo === voucherNo) {
        original = je;
        break;
      }
    }

    if (!original) {
      throw new NotFoundException(`Journal entry '${voucherNo}' not found for tenant ${tenantId}`);
    }

    if (original.status === 'CANCELLED') {
      throw new BadRequestException(`Journal entry '${voucherNo}' is already cancelled`);
    }

    // Invert debits and credits
    const reversalLines: CreateJournalEntryDto['lines'] = original.lines.map((l) => ({
      accountId: l.accountId,
      debitAmount: l.creditAmount, // swapped
      creditAmount: l.debitAmount, // swapped
      userRemark: `Reversal of line ${l.id}: ${reversalRemark}`,
    }));

    const reversal = await this.createAndSubmitJournalEntry(tenantId, {
      voucherNo: `REV-${original.voucherNo}`,
      postingDate: original.postingDate.toISOString(),
      fiscalYearId: original.fiscalYearId,
      userRemark: `Reversal of ${original.voucherNo}: ${reversalRemark}`,
      lines: reversalLines,
    });

    original.status = 'CANCELLED';
    original.updatedAt = new Date();
    return reversal;
  }

  // ==========================================================================
  // Trial Balance Report
  // ==========================================================================

  async getTrialBalance(tenantId: string, fiscalYearId: string): Promise<TrialBalanceReport> {
    const fy = await this.getFiscalYear(tenantId, fiscalYearId);
    const tenantAccounts = await this.listAccounts(tenantId);

    if (this.dbService?.getPool?.()) {
      const glRes = await this.dbService.query<{
        account_id: string;
        total_debit: string | number;
        total_credit: string | number;
      }>(
        `SELECT account_id, COALESCE(SUM(debit), 0) as total_debit, COALESCE(SUM(credit), 0) as total_credit
         FROM acc_gl_entries
         WHERE tenant_id = $1 AND fiscal_year_id = $2 AND is_cancelled = false
         GROUP BY account_id`,
        [tenantId, fy.id],
        tenantId,
      );
      const glMap = new Map<string, { debit: number; credit: number }>();
      for (const row of glRes.rows) {
        glMap.set(row.account_id, {
          debit: Number(row.total_debit),
          credit: Number(row.total_credit),
        });
      }

      let sumDebits = 0;
      let sumCredits = 0;

      const accountRows = tenantAccounts.map((acc) => {
        const gl = glMap.get(acc.id) || { debit: 0, credit: 0 };
        sumDebits += gl.debit;
        sumCredits += gl.credit;

        return {
          accountId: acc.id,
          accountNumber: acc.accountNumber,
          accountName: acc.accountName,
          rootType: acc.rootType,
          totalDebit: Number(gl.debit.toFixed(2)),
          totalCredit: Number(gl.credit.toFixed(2)),
          netBalance: acc.balance,
        };
      });

      sumDebits = Number(sumDebits.toFixed(2));
      sumCredits = Number(sumCredits.toFixed(2));
      const isBalanced = Math.abs(sumDebits - sumCredits) <= 0.001;

      return {
        fiscalYearId: fy.id,
        accounts: accountRows,
        totalDebits: sumDebits,
        totalCredits: sumCredits,
        isBalanced,
      };
    }

    let sumDebits = 0;
    let sumCredits = 0;

    const accountRows = tenantAccounts.map((acc) => {
      let accDebit = 0;
      let accCredit = 0;

      for (const gl of this.glEntries.values()) {
        if (gl.tenantId === tenantId && gl.accountId === acc.id && gl.fiscalYearId === fy.id) {
          accDebit += gl.debit;
          accCredit += gl.credit;
        }
      }

      sumDebits += accDebit;
      sumCredits += accCredit;

      return {
        accountId: acc.id,
        accountNumber: acc.accountNumber,
        accountName: acc.accountName,
        rootType: acc.rootType,
        totalDebit: Number(accDebit.toFixed(2)),
        totalCredit: Number(accCredit.toFixed(2)),
        netBalance: acc.balance,
      };
    });

    sumDebits = Number(sumDebits.toFixed(2));
    sumCredits = Number(sumCredits.toFixed(2));
    const isBalanced = Math.abs(sumDebits - sumCredits) <= 0.001;

    return {
      fiscalYearId: fy.id,
      accounts: accountRows,
      totalDebits: sumDebits,
      totalCredits: sumCredits,
      isBalanced,
    };
  }

  /** Ensures an active Fiscal Year and default Clinical Chart of Accounts exist for `tenantId`. */
  async ensureClinicalScaffold(tenantId: string): Promise<ClinicalAccountsScaffold> {
    return ensureClinicalAccountingScaffold(this.dbService, this, tenantId);
  }

  listMemoryFiscalYears(tenantId: string): FiscalYearRecord[] {
    return Array.from(this.fiscalYears.values()).filter((fy) => fy.tenantId === tenantId);
  }

  async listFiscalYears(tenantId: string): Promise<FiscalYearRecord[]> {
    return listFiscalYearsForTenant(this.dbService, this, tenantId);
  }

  async listJournalEntries(tenantId: string): Promise<JournalEntryRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT id, tenant_id, voucher_no, posting_date, fiscal_year_id, status,
                total_debit, total_credit, user_remark, created_at, updated_at
         FROM acc_journal_entries WHERE tenant_id = $1 ORDER BY posting_date DESC, created_at DESC LIMIT 100`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        tenantId: String(r.tenant_id),
        voucherNo: String(r.voucher_no),
        postingDate: new Date(String(r.posting_date)),
        fiscalYearId: String(r.fiscal_year_id),
        status: r.status as JournalEntryRecord['status'],
        totalDebit: Number(r.total_debit),
        totalCredit: Number(r.total_credit),
        userRemark: r.user_remark ? String(r.user_remark) : null,
        lines: [],
        createdAt: new Date(String(r.created_at)),
        updatedAt: new Date(String(r.updated_at)),
      }));
    }
    return Array.from(this.journalEntries.values()).filter((j) => j.tenantId === tenantId);
  }
}
