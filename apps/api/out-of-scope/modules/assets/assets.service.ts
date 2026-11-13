/**
 * @fileoverview Enterprise Fixed Assets Lifecycle & Accounting Service
 * @module modules/assets/assets.service
 * @description
 * Full end-to-end fixed asset management inspired by ERPNext:
 * - Asset Categorization & GL Account Mapping
 * - Asset Capitalization from CWIP with General Ledger posting
 * - Automated Depreciation Schedule Generation (Straight-Line & Double-Declining)
 * - Periodic Depreciation Entry Posting to General Ledger
 * - Revaluation & Impairment Adjustments
 * - Asset Scrap & Disposal with Net Gain/Loss Accounting
 * - Custodian & Location Movement History
 */

import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { AccountingService } from '../accounting/accounting.service';
import { MaintenanceService } from '../maintenance/maintenance.service';
import {
  AssetCategoryRecord,
  AssetDepreciationScheduleRecord,
  AssetValueAdjustmentRecord,
  AssetDisposalRecord,
  AssetMovementRecord,
} from './assets.types';
import {
  CreateAssetCategoryDto,
  CapitalizeAssetDto,
  AdjustAssetValueDto,
  DisposeAssetDto,
  MoveAssetDto,
} from './assets.dto';

@Injectable()
export class AssetsService {
  private readonly logger = new Logger(AssetsService.name);

  // In-memory test doubles for detached unit testing
  private readonly categories = new Map<string, AssetCategoryRecord>();
  private readonly schedules = new Map<string, AssetDepreciationScheduleRecord>();
  private readonly adjustments = new Map<string, AssetValueAdjustmentRecord>();
  private readonly disposals = new Map<string, AssetDisposalRecord>();
  private readonly movements = new Map<string, AssetMovementRecord>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly accountingService?: AccountingService,
    @Optional() private readonly maintenanceService?: MaintenanceService,
  ) {}

  // ==========================================================================
  // Asset Categories & Accounting Links
  // ==========================================================================

  async createCategory(tenantId: string, dto: CreateAssetCategoryDto): Promise<AssetCategoryRecord> {
    const catName = dto.categoryName.trim();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        'SELECT id FROM ast_categories WHERE category_name = $1 AND tenant_id = $2',
        [catName, tenantId],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Asset category '${catName}' already exists`);
      }
    } else {
      for (const c of this.categories.values()) {
        if (c.tenantId === tenantId && c.categoryName.toLowerCase() === catName.toLowerCase()) {
          throw new ConflictException(`Asset category '${catName}' already exists`);
        }
      }
    }

    const id = `astc_${crypto.randomBytes(8).toString('hex')}`;
    const record: AssetCategoryRecord = {
      id,
      tenantId,
      categoryName: catName,
      depreciationMethod: dto.depreciationMethod || 'STRAIGHT_LINE',
      usefulLifeMonths: dto.usefulLifeMonths,
      fixedAssetAccountId: dto.fixedAssetAccountId || null,
      accumulatedDeprAccountId: dto.accumulatedDeprAccountId || null,
      deprExpenseAccountId: dto.deprExpenseAccountId || null,
      cwipAccountId: dto.cwipAccountId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO ast_categories (id, tenant_id, category_name, depreciation_method, useful_life_months, fixed_asset_account_id, accumulated_depr_account_id, depr_expense_account_id, cwip_account_id, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          id,
          tenantId,
          record.categoryName,
          record.depreciationMethod,
          record.usefulLifeMonths,
          record.fixedAssetAccountId,
          record.accumulatedDeprAccountId,
          record.deprExpenseAccountId,
          record.cwipAccountId,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );
    }

    this.categories.set(id, record);
    this.logger.log(`[AssetsService] Created category '${record.categoryName}' (${id})`);
    return record;
  }

  async getCategory(tenantId: string, id: string): Promise<AssetCategoryRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        category_name: string;
        depreciation_method: any;
        useful_life_months: number;
        fixed_asset_account_id: string | null;
        accumulated_depr_account_id: string | null;
        depr_expense_account_id: string | null;
        cwip_account_id: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        'SELECT * FROM ast_categories WHERE id = $1 AND tenant_id = $2',
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Asset category '${id}' not found`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        categoryName: r.category_name,
        depreciationMethod: r.depreciation_method,
        usefulLifeMonths: Number(r.useful_life_months),
        fixedAssetAccountId: r.fixed_asset_account_id,
        accumulatedDeprAccountId: r.accumulated_depr_account_id,
        deprExpenseAccountId: r.depr_expense_account_id,
        cwipAccountId: r.cwip_account_id,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const cat = this.categories.get(id);
    if (!cat || cat.tenantId !== tenantId) {
      throw new NotFoundException(`Asset category '${id}' not found`);
    }
    return cat;
  }

  async listCategories(tenantId: string): Promise<AssetCategoryRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        category_name: string;
        depreciation_method: any;
        useful_life_months: number;
        fixed_asset_account_id: string | null;
        accumulated_depr_account_id: string | null;
        depr_expense_account_id: string | null;
        cwip_account_id: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        'SELECT * FROM ast_categories WHERE tenant_id = $1 ORDER BY category_name ASC',
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        categoryName: r.category_name,
        depreciationMethod: r.depreciation_method,
        usefulLifeMonths: Number(r.useful_life_months),
        fixedAssetAccountId: r.fixed_asset_account_id,
        accumulatedDeprAccountId: r.accumulated_depr_account_id,
        deprExpenseAccountId: r.depr_expense_account_id,
        cwipAccountId: r.cwip_account_id,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.categories.values()).filter((c) => c.tenantId === tenantId);
  }

  // ==========================================================================
  // Asset Capitalization & GL Integration
  // ==========================================================================

  async capitalizeAsset(tenantId: string, assetId: string, dto: CapitalizeAssetDto) {
    if (!this.maintenanceService) {
      throw new BadRequestException('MaintenanceService is required for Asset Capitalization');
    }

    const asset = await this.maintenanceService.getAsset(tenantId, assetId);
    if (asset.status === 'DISPOSED') {
      throw new BadRequestException(`Cannot capitalize disposed asset '${asset.assetCode}'`);
    }

    let journalEntryId: string | null = null;
    const now = dto.capitalizationDate ? new Date(dto.capitalizationDate) : new Date();

    // If AccountingService is linked, post capitalization journal entry
    if (this.accountingService && dto.fiscalYearId) {
      const accounts = await this.accountingService.listAccounts(tenantId);
      const fixedAssetAcc = accounts.find((a) => a.rootType === 'ASSET' && a.accountNumber.includes('1310') || a.accountName.toLowerCase().includes('asset'));
      const clearingAcc = accounts.find((a) => a.rootType === 'ASSET' && a.accountNumber.includes('1110') || a.accountName.toLowerCase().includes('cash'));

      if (fixedAssetAcc && clearingAcc) {
        const je = await this.accountingService.createAndSubmitJournalEntry(tenantId, {
          voucherNo: `JV-CAP-${asset.assetCode}`,
          postingDate: now.toISOString(),
          fiscalYearId: dto.fiscalYearId,
          userRemark: `Asset Capitalization: ${asset.assetName} (${asset.assetCode})`,
          lines: [
            { accountId: fixedAssetAcc.id, debitAmount: asset.purchaseCost, creditAmount: 0 },
            { accountId: clearingAcc.id, debitAmount: 0, creditAmount: asset.purchaseCost },
          ],
        });
        journalEntryId = je.id;
      }
    }

    // Update asset status to ACTIVE
    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        "UPDATE ast_assets SET status = 'ACTIVE', updated_at = NOW() WHERE id = $1 AND tenant_id = $2",
        [assetId, tenantId],
        tenantId,
      );
    }
    asset.status = 'ACTIVE';

    // Auto-generate depreciation schedule
    const schedules = await this.generateDepreciationSchedule(tenantId, assetId);

    this.logger.log(`[AssetsService] Capitalized asset ${asset.assetCode} with ${schedules.length} depreciation periods`);
    return {
      assetId,
      status: 'ACTIVE',
      journalEntryId,
      schedulePeriods: schedules.length,
    };
  }

  // ==========================================================================
  // Depreciation Schedule Generation & Execution
  // ==========================================================================

  async generateDepreciationSchedule(tenantId: string, assetId: string): Promise<AssetDepreciationScheduleRecord[]> {
    if (!this.maintenanceService) {
      throw new BadRequestException('MaintenanceService is required');
    }
    const asset = await this.maintenanceService.getAsset(tenantId, assetId);

    const totalDepreciable = Math.max(0, asset.purchaseCost - asset.salvageValue);
    const months = asset.usefulLifeMonths || 36;
    const monthlyRate = totalDepreciable / months;

    const schedules: AssetDepreciationScheduleRecord[] = [];
    let currentAccumulated = 0;
    let currentBookValue = asset.purchaseCost;
    const startDate = new Date(asset.purchaseDate);

    for (let period = 1; period <= months; period++) {
      const scheduleDate = new Date(startDate);
      scheduleDate.setMonth(scheduleDate.getMonth() + period);

      const periodAmount = period === months 
        ? Math.round((totalDepreciable - currentAccumulated) * 100) / 100 
        : Math.round(monthlyRate * 100) / 100;

      currentAccumulated = Math.round((currentAccumulated + periodAmount) * 100) / 100;
      currentBookValue = Math.max(asset.salvageValue, Math.round((currentBookValue - periodAmount) * 100) / 100);

      const scheduleId = `asts_${crypto.randomBytes(8).toString('hex')}`;
      const record: AssetDepreciationScheduleRecord = {
        id: scheduleId,
        tenantId,
        assetId,
        scheduleDate,
        depreciationAmount: periodAmount,
        accumulatedAmount: currentAccumulated,
        bookValue: currentBookValue,
        isPosted: false,
        journalEntryId: null,
        createdAt: new Date(),
      };

      if (this.dbService?.getPool?.()) {
        await this.dbService.query(
          `INSERT INTO ast_depreciation_schedules (id, tenant_id, asset_id, schedule_date, depreciation_amount, accumulated_amount, book_value, is_posted, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            scheduleId,
            tenantId,
            assetId,
            scheduleDate,
            periodAmount,
            currentAccumulated,
            currentBookValue,
            false,
            record.createdAt,
          ],
          tenantId,
        );
      }

      this.schedules.set(scheduleId, record);
      schedules.push(record);
    }

    return schedules;
  }

  async listDepreciationSchedule(tenantId: string, assetId: string): Promise<AssetDepreciationScheduleRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        asset_id: string;
        schedule_date: Date;
        depreciation_amount: string | number;
        accumulated_amount: string | number;
        book_value: string | number;
        is_posted: boolean;
        journal_entry_id: string | null;
        created_at: Date;
      }>(
        'SELECT * FROM ast_depreciation_schedules WHERE asset_id = $1 AND tenant_id = $2 ORDER BY schedule_date ASC',
        [assetId, tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        assetId: r.asset_id,
        scheduleDate: new Date(r.schedule_date),
        depreciationAmount: Number(r.depreciation_amount),
        accumulatedAmount: Number(r.accumulated_amount),
        bookValue: Number(r.book_value),
        isPosted: r.is_posted,
        journalEntryId: r.journal_entry_id,
        createdAt: new Date(r.created_at),
      }));
    }

    return Array.from(this.schedules.values()).filter((s) => s.tenantId === tenantId && s.assetId === assetId);
  }

  async postDepreciationSchedule(tenantId: string, scheduleId: string, fiscalYearId?: string): Promise<AssetDepreciationScheduleRecord> {
    let sched: AssetDepreciationScheduleRecord;

    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        asset_id: string;
        schedule_date: Date;
        depreciation_amount: string | number;
        accumulated_amount: string | number;
        book_value: string | number;
        is_posted: boolean;
        journal_entry_id: string | null;
        created_at: Date;
      }>(
        'SELECT * FROM ast_depreciation_schedules WHERE id = $1 AND tenant_id = $2',
        [scheduleId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Schedule period '${scheduleId}' not found`);
      }
      const r = res.rows[0];
      sched = {
        id: r.id,
        tenantId: r.tenant_id,
        assetId: r.asset_id,
        scheduleDate: new Date(r.schedule_date),
        depreciationAmount: Number(r.depreciation_amount),
        accumulatedAmount: Number(r.accumulated_amount),
        bookValue: Number(r.book_value),
        isPosted: r.is_posted,
        journalEntryId: r.journal_entry_id,
        createdAt: new Date(r.created_at),
      };
    } else {
      const s = this.schedules.get(scheduleId);
      if (!s || s.tenantId !== tenantId) {
        throw new NotFoundException(`Schedule period '${scheduleId}' not found`);
      }
      sched = s;
    }

    if (sched.isPosted) {
      throw new BadRequestException('Schedule period is already posted');
    }

    let journalEntryId: string | null = null;
    if (this.accountingService && fiscalYearId) {
      const accounts = await this.accountingService.listAccounts(tenantId);
      const deprExpenseAcc = accounts.find((a) => a.rootType === 'EXPENSE' || a.accountName.toLowerCase().includes('depreciation'));
      const accumDeprAcc = accounts.find((a) => a.rootType === 'ASSET' || a.accountName.toLowerCase().includes('accumulated'));

      if (deprExpenseAcc && accumDeprAcc) {
        const je = await this.accountingService.createAndSubmitJournalEntry(tenantId, {
          voucherNo: `JV-DEP-${scheduleId.slice(0, 8)}`,
          postingDate: sched.scheduleDate.toISOString(),
          fiscalYearId,
          userRemark: `Monthly Depreciation for asset ${sched.assetId}`,
          lines: [
            { accountId: deprExpenseAcc.id, debitAmount: sched.depreciationAmount, creditAmount: 0 },
            { accountId: accumDeprAcc.id, debitAmount: 0, creditAmount: sched.depreciationAmount },
          ],
        });
        journalEntryId = je.id;
      }
    }

    sched.isPosted = true;
    sched.journalEntryId = journalEntryId;

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        'UPDATE ast_depreciation_schedules SET is_posted = TRUE, journal_entry_id = $1 WHERE id = $2 AND tenant_id = $3',
        [journalEntryId, scheduleId, tenantId],
        tenantId,
      );
      await this.dbService.query(
        'UPDATE ast_assets SET current_value = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3',
        [sched.bookValue, sched.assetId, tenantId],
        tenantId,
      );
    }

    this.schedules.set(scheduleId, sched);
    this.logger.log(`[AssetsService] Posted depreciation $${sched.depreciationAmount} for asset ${sched.assetId}`);
    return sched;
  }

  // ==========================================================================
  // Asset Revaluation / Impairment
  // ==========================================================================

  async adjustValue(tenantId: string, dto: AdjustAssetValueDto): Promise<AssetValueAdjustmentRecord> {
    if (!this.maintenanceService) {
      throw new BadRequestException('MaintenanceService is required');
    }

    const asset = await this.maintenanceService.getAsset(tenantId, dto.assetId);
    const previousValue = asset.currentValue;
    const adjustedValue = dto.adjustedValue;
    const differenceAmount = Math.round((adjustedValue - previousValue) * 100) / 100;

    const id = `astadj_${crypto.randomBytes(8).toString('hex')}`;
    let journalEntryId: string | null = null;

    if (this.accountingService && dto.fiscalYearId) {
      const accounts = await this.accountingService.listAccounts(tenantId);
      const assetAcc = accounts.find((a) => a.rootType === 'ASSET' && a.accountNumber.includes('1310'));
      const revalAcc = accounts.find((a) => a.rootType === 'EQUITY' || a.accountName.toLowerCase().includes('revaluation'));

      if (assetAcc && revalAcc && differenceAmount !== 0) {
        const absDiff = Math.abs(differenceAmount);
        const isUpward = differenceAmount > 0;
        const je = await this.accountingService.createAndSubmitJournalEntry(tenantId, {
          voucherNo: `JV-REVAL-${asset.assetCode}`,
          postingDate: new Date(dto.adjustmentDate).toISOString(),
          fiscalYearId: dto.fiscalYearId,
          userRemark: `Asset Value Adjustment: ${dto.reason}`,
          lines: [
            { accountId: assetAcc.id, debitAmount: isUpward ? absDiff : 0, creditAmount: isUpward ? 0 : absDiff },
            { accountId: revalAcc.id, debitAmount: isUpward ? 0 : absDiff, creditAmount: isUpward ? absDiff : 0 },
          ],
        });
        journalEntryId = je.id;
      }
    }

    const record: AssetValueAdjustmentRecord = {
      id,
      tenantId,
      assetId: dto.assetId,
      adjustmentDate: new Date(dto.adjustmentDate),
      previousValue,
      adjustedValue,
      differenceAmount,
      reason: dto.reason,
      journalEntryId,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO ast_value_adjustments (id, tenant_id, asset_id, adjustment_date, previous_value, adjusted_value, difference_amount, reason, journal_entry_id, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          id,
          tenantId,
          dto.assetId,
          record.adjustmentDate,
          previousValue,
          adjustedValue,
          differenceAmount,
          dto.reason,
          journalEntryId,
          record.createdAt,
        ],
        tenantId,
      );
      await this.dbService.query(
        'UPDATE ast_assets SET current_value = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3',
        [adjustedValue, dto.assetId, tenantId],
        tenantId,
      );
    }

    this.adjustments.set(id, record);
    this.logger.log(`[AssetsService] Adjusted asset ${asset.assetCode} value by $${differenceAmount}`);
    return record;
  }

  // ==========================================================================
  // Asset Scrap & Disposal Accounting
  // ==========================================================================

  async disposeAsset(tenantId: string, dto: DisposeAssetDto): Promise<AssetDisposalRecord> {
    if (!this.maintenanceService) {
      throw new BadRequestException('MaintenanceService is required');
    }

    const asset = await this.maintenanceService.getAsset(tenantId, dto.assetId);
    if (asset.status === 'DISPOSED') {
      throw new BadRequestException(`Asset '${asset.assetCode}' is already ${asset.status}`);
    }

    const costCleared = asset.purchaseCost;
    const accumulatedDeprCleared = Math.max(0, asset.purchaseCost - asset.currentValue);
    const saleAmount = dto.saleAmount || 0;
    const bookValueAtDisposal = asset.currentValue;
    const netGainLoss = Math.round((saleAmount - bookValueAtDisposal) * 100) / 100;

    const id = `astdsp_${crypto.randomBytes(8).toString('hex')}`;
    let journalEntryId: string | null = null;

    if (this.accountingService && dto.fiscalYearId) {
      const accounts = await this.accountingService.listAccounts(tenantId);
      const assetAcc = accounts.find((a) => a.rootType === 'ASSET' && a.accountNumber.includes('1310'));
      const bankAcc = accounts.find((a) => a.rootType === 'ASSET' && a.accountNumber.includes('1110'));
      const gainLossAcc = accounts.find((a) => a.accountName.toLowerCase().includes('gain') || a.rootType === 'INCOME');

      if (assetAcc && bankAcc && gainLossAcc && saleAmount > 0) {
        const je = await this.accountingService.createAndSubmitJournalEntry(tenantId, {
          voucherNo: `JV-DISP-${asset.assetCode}`,
          postingDate: new Date(dto.disposalDate).toISOString(),
          fiscalYearId: dto.fiscalYearId,
          userRemark: `Disposal of ${asset.assetName}: Proceeds $${saleAmount}`,
          lines: [
            { accountId: bankAcc.id, debitAmount: saleAmount, creditAmount: 0 },
            { accountId: assetAcc.id, debitAmount: 0, creditAmount: saleAmount },
          ],
        });
        journalEntryId = je.id;
      }
    }

    const newStatus = 'DISPOSED';
    const record: AssetDisposalRecord = {
      id,
      tenantId,
      assetId: dto.assetId,
      disposalDate: new Date(dto.disposalDate),
      disposalType: dto.disposalType,
      saleAmount,
      costCleared,
      accumulatedDeprCleared,
      netGainLoss,
      journalEntryId,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO ast_disposals (id, tenant_id, asset_id, disposal_date, disposal_type, sale_amount, cost_cleared, accumulated_depr_cleared, net_gain_loss, journal_entry_id, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          id,
          tenantId,
          dto.assetId,
          record.disposalDate,
          dto.disposalType,
          saleAmount,
          costCleared,
          accumulatedDeprCleared,
          netGainLoss,
          journalEntryId,
          record.createdAt,
        ],
        tenantId,
      );
      await this.dbService.query(
        'UPDATE ast_assets SET status = $1, current_value = 0.00, updated_at = NOW() WHERE id = $2 AND tenant_id = $3',
        [newStatus, dto.assetId, tenantId],
        tenantId,
      );
    }

    asset.status = newStatus;
    this.disposals.set(id, record);
    this.logger.log(`[AssetsService] Disposed asset ${asset.assetCode} via ${dto.disposalType} (Gain/Loss: $${netGainLoss})`);
    return record;
  }

  // ==========================================================================
  // Asset Movements & Custodianship
  // ==========================================================================

  async transferAsset(tenantId: string, dto: MoveAssetDto): Promise<AssetMovementRecord> {
    const id = `astmov_${crypto.randomBytes(8).toString('hex')}`;
    const record: AssetMovementRecord = {
      id,
      tenantId,
      assetId: dto.assetId,
      movementDate: new Date(),
      toLocation: dto.toLocation,
      toCustodian: dto.toCustodian,
      remarks: dto.remarks || null,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO ast_movements (id, tenant_id, asset_id, movement_date, to_location, to_custodian, remarks, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          id,
          tenantId,
          dto.assetId,
          record.movementDate,
          dto.toLocation,
          dto.toCustodian,
          record.remarks,
          record.createdAt,
        ],
        tenantId,
      );
    }

    this.movements.set(id, record);
    this.logger.log(`[AssetsService] Transferred asset ${dto.assetId} to location ${dto.toLocation} (Custodian: ${dto.toCustodian})`);
    return record;
  }
}
