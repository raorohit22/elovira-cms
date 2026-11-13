import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import {
  AssetRecord,
  MaintenanceScheduleRecord,
  MaintenanceWorkOrderRecord,
  InspectionRecord,
  WorkOrderStatus,
} from './maintenance.types';
import { CreateAssetDto } from './dtos/create-asset.dto';
import { CreateMaintenanceScheduleDto } from './dtos/create-schedule.dto';
import { CreateMaintenanceWorkOrderDto } from './dtos/create-work-order.dto';
import { CreateInspectionDto } from './dtos/create-inspection.dto';

@Injectable()
export class MaintenanceService {
  private readonly logger = new Logger(MaintenanceService.name);

  // In-memory tenant caches for high speed & unit testing isolation
  private readonly assets = new Map<string, AssetRecord>();
  private readonly schedules = new Map<string, MaintenanceScheduleRecord>();
  private readonly workOrders = new Map<string, MaintenanceWorkOrderRecord>();
  private readonly inspections = new Map<string, InspectionRecord[]>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // ==========================================================================
  // Asset Management & Depreciation
  // ==========================================================================

  async createAsset(tenantId: string, dto: CreateAssetDto): Promise<AssetRecord> {
    const code = dto.assetCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM ast_assets WHERE tenant_id = $1 AND asset_code = $2`,
        [tenantId, code],
        tenantId,
      );
      if (dup.rows.length > 0) {
        throw new ConflictException(`Asset code '${code}' already exists for tenant '${tenantId}'`);
      }
    }

    for (const a of this.assets.values()) {
      if (a.tenantId === tenantId && a.assetCode === code) {
        throw new ConflictException(`Asset code '${code}' already exists for tenant '${tenantId}'`);
      }
    }

    const id = `ast_${crypto.randomBytes(8).toString('hex')}`;
    const salvageValue = dto.salvageValue ?? 0;
    const record: AssetRecord = {
      id,
      tenantId,
      assetCode: code,
      assetName: dto.assetName.trim(),
      category: dto.category,
      vehicleId: dto.vehicleId || null,
      purchaseDate: new Date(dto.purchaseDate),
      purchaseCost: dto.purchaseCost,
      currentValue: dto.purchaseCost,
      salvageValue,
      usefulLifeMonths: dto.usefulLifeMonths,
      depreciationMethod: dto.depreciationMethod || 'STRAIGHT_LINE',
      currentOdometerKm: dto.currentOdometerKm ?? (dto.category === 'VEHICLE' ? 0 : null),
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO ast_assets (id, tenant_id, asset_code, asset_name, category, vehicle_id, purchase_date, purchase_cost, current_value, salvage_value, useful_life_months, depreciation_method, current_odometer_km, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
          [
            id,
            tenantId,
            record.assetCode,
            record.assetName,
            record.category,
            record.vehicleId,
            record.purchaseDate,
            record.purchaseCost,
            record.currentValue,
            record.salvageValue,
            record.usefulLifeMonths,
            record.depreciationMethod,
            record.currentOdometerKm,
            record.status,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[MaintenanceService] DB insert ast_assets failed: ${(err as Error).message}`);
      }
    }

    this.assets.set(id, record);
    this.logger.log(`[MaintenanceService] Created Asset '${record.assetCode}' (${record.assetName}) for tenant: ${tenantId}`);
    return record;
  }

  async calculateDepreciation(tenantId: string, assetId: string, monthsElapsed: number): Promise<{ monthlyExpense: number; newBookValue: number }> {
    const asset = await this.getAsset(tenantId, assetId);
    if (monthsElapsed <= 0) {
      throw new BadRequestException('Months elapsed must be greater than zero');
    }

    let monthlyExpense = 0;
    if (asset.depreciationMethod === 'STRAIGHT_LINE') {
      const depreciableAmount = Math.max(0, asset.purchaseCost - asset.salvageValue);
      monthlyExpense = Math.round((depreciableAmount / asset.usefulLifeMonths) * 100) / 100;
    } else {
      // Double declining balance
      const straightLineRate = 1 / (asset.usefulLifeMonths / 12);
      const ddbRate = (straightLineRate * 2) / 12; // Monthly rate
      monthlyExpense = Math.round(asset.currentValue * ddbRate * 100) / 100;
    }

    const totalDepreciation = monthlyExpense * monthsElapsed;
    const newBookValue = Math.max(asset.salvageValue, Math.round((asset.purchaseCost - totalDepreciation) * 100) / 100);

    asset.currentValue = newBookValue;
    asset.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE ast_assets SET current_value = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [newBookValue, asset.updatedAt, assetId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[MaintenanceService] DB update depreciation failed: ${(err as Error).message}`);
      }
    }

    this.assets.set(assetId, asset);
    return { monthlyExpense, newBookValue };
  }

  // ==========================================================================
  // Preventative Maintenance Schedules & Odometer Monitoring
  // ==========================================================================

  async createSchedule(tenantId: string, dto: CreateMaintenanceScheduleDto): Promise<MaintenanceScheduleRecord> {
    const asset = await this.getAsset(tenantId, dto.assetId);
    const id = `sch_${crypto.randomBytes(8).toString('hex')}`;

    const now = new Date();
    let nextDueDate: Date | null = null;
    if (dto.intervalDays) {
      nextDueDate = new Date(now.getTime() + dto.intervalDays * 86400 * 1000);
    }

    let nextDueKm: number | null = null;
    if (dto.intervalKm && asset.currentOdometerKm !== null && asset.currentOdometerKm !== undefined) {
      nextDueKm = asset.currentOdometerKm + dto.intervalKm;
    }

    const record: MaintenanceScheduleRecord = {
      id,
      tenantId,
      assetId: dto.assetId,
      taskName: dto.taskName.trim(),
      intervalDays: dto.intervalDays || null,
      intervalKm: dto.intervalKm || null,
      lastPerformedDate: null,
      lastPerformedKm: null,
      nextDueDate,
      nextDueKm,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO ast_maintenance_schedules (id, tenant_id, asset_id, task_name, interval_days, interval_km, next_due_date, next_due_km, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            id,
            tenantId,
            record.assetId,
            record.taskName,
            record.intervalDays,
            record.intervalKm,
            record.nextDueDate,
            record.nextDueKm,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[MaintenanceService] DB insert ast_maintenance_schedules failed: ${(err as Error).message}`);
      }
    }

    this.schedules.set(id, record);
    this.logger.log(`[MaintenanceService] Created Maintenance Schedule '${record.taskName}' for asset '${record.assetId}'`);
    return record;
  }

  async updateOdometer(tenantId: string, assetId: string, newKm: number): Promise<{ asset: AssetRecord; triggeredOrders: MaintenanceWorkOrderRecord[] }> {
    const asset = await this.getAsset(tenantId, assetId);
    if (asset.currentOdometerKm !== null && asset.currentOdometerKm !== undefined && newKm < asset.currentOdometerKm) {
      throw new BadRequestException(`Odometer cannot decrease from ${asset.currentOdometerKm} km to ${newKm} km`);
    }

    asset.currentOdometerKm = newKm;
    asset.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE ast_assets SET current_odometer_km = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [newKm, asset.updatedAt, assetId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[MaintenanceService] DB update odometer failed: ${(err as Error).message}`);
      }
    }
    this.assets.set(assetId, asset);

    // Evaluate triggered schedules
    const triggeredOrders: MaintenanceWorkOrderRecord[] = [];
    const now = new Date();

    let schedulesToEval: MaintenanceScheduleRecord[] = [];
    if (this.dbService?.getPool?.()) {
      const sRes = await this.dbService.query<{
        id: string;
        tenant_id: string;
        asset_id: string;
        task_name: string;
        interval_days: number | string | null;
        interval_km: number | string | null;
        last_performed_date: Date | null;
        last_performed_km: number | string | null;
        next_due_date: Date | null;
        next_due_km: number | string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, asset_id, task_name, interval_days, interval_km, last_performed_date, last_performed_km, next_due_date, next_due_km, created_at, updated_at
         FROM ast_maintenance_schedules WHERE tenant_id = $1 AND asset_id = $2`,
        [tenantId, assetId],
        tenantId,
      );
      schedulesToEval = sRes.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        assetId: r.asset_id,
        taskName: r.task_name,
        intervalDays: r.interval_days !== null ? Number(r.interval_days) : null,
        intervalKm: r.interval_km !== null ? Number(r.interval_km) : null,
        lastPerformedDate: r.last_performed_date ? new Date(r.last_performed_date) : null,
        lastPerformedKm: r.last_performed_km !== null ? Number(r.last_performed_km) : null,
        nextDueDate: r.next_due_date ? new Date(r.next_due_date) : null,
        nextDueKm: r.next_due_km !== null ? Number(r.next_due_km) : null,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    } else {
      schedulesToEval = Array.from(this.schedules.values()).filter(
        (sch) => sch.tenantId === tenantId && sch.assetId === assetId,
      );
    }

    for (const sch of schedulesToEval) {
      if (sch.tenantId === tenantId && sch.assetId === assetId) {
        const isKmDue = sch.nextDueKm !== null && newKm >= sch.nextDueKm;
        const isDateDue = sch.nextDueDate !== null && now >= sch.nextDueDate;

        if (isKmDue || isDateDue) {
          this.logger.warn(`[MaintenanceService] PREVENTATIVE MAINTENANCE DUE: Schedule '${sch.taskName}' triggered for asset ${asset.assetCode}`);
          const wo = await this.createWorkOrder(tenantId, {
            assetId,
            scheduleId: sch.id,
            description: `Scheduled Service: ${sch.taskName} (Triggered at ${newKm} km)`,
            odometerReadingKm: newKm,
          });
          triggeredOrders.push(wo);
        }
      }
    }

    return { asset, triggeredOrders };
  }

  // ==========================================================================
  // Work Orders & Parts Consumption
  // ==========================================================================

  async createWorkOrder(tenantId: string, dto: CreateMaintenanceWorkOrderDto): Promise<MaintenanceWorkOrderRecord> {
    const asset = await this.getAsset(tenantId, dto.assetId);
    const id = `mwo_${crypto.randomBytes(8).toString('hex')}`;
    const woNumber = `MWO-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const parts = (dto.partsUsed || []).map((p) => ({
      itemId: p.itemId,
      qty: p.qty,
      unitCost: p.unitCost,
      lineTotal: Math.round(p.qty * p.unitCost * 100) / 100,
    }));

    const partsCost = Math.round(parts.reduce((sum, p) => sum + p.lineTotal, 0) * 100) / 100;
    const laborCost = dto.laborCost ?? 0;
    const totalCost = Math.round((laborCost + partsCost) * 100) / 100;

    const record: MaintenanceWorkOrderRecord = {
      id,
      tenantId,
      workOrderNumber: woNumber,
      assetId: dto.assetId,
      scheduleId: dto.scheduleId || null,
      description: dto.description.trim(),
      status: 'OPEN',
      laborCost,
      partsCost,
      totalCost,
      partsUsed: parts,
      odometerReadingKm: dto.odometerReadingKm ?? asset.currentOdometerKm ?? null,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO ast_work_orders (id, tenant_id, work_order_number, asset_id, schedule_id, description, status, labor_cost, parts_cost, total_cost, parts_used, odometer_reading_km, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [
            id,
            tenantId,
            record.workOrderNumber,
            record.assetId,
            record.scheduleId,
            record.description,
            record.status,
            record.laborCost,
            record.partsCost,
            record.totalCost,
            JSON.stringify(record.partsUsed),
            record.odometerReadingKm,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[MaintenanceService] DB insert ast_work_orders failed: ${(err as Error).message}`);
      }
    }

    // Set asset in maintenance
    asset.status = 'IN_MAINTENANCE';
    this.assets.set(asset.id, asset);

    this.workOrders.set(id, record);
    this.logger.log(`[MaintenanceService] Created Work Order ${record.workOrderNumber} for asset ${asset.assetCode}`);
    return record;
  }

  async completeWorkOrder(tenantId: string, workOrderId: string): Promise<MaintenanceWorkOrderRecord> {
    const wo = await this.getWorkOrder(tenantId, workOrderId);
    if (wo.status === 'COMPLETED' || wo.status === 'CANCELLED') {
      throw new BadRequestException(`Work order ${wo.workOrderNumber} is already ${wo.status}`);
    }

    wo.status = 'COMPLETED';
    wo.completedAt = new Date();
    wo.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE ast_work_orders SET status = 'COMPLETED', completed_at = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [wo.completedAt, wo.updatedAt, workOrderId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[MaintenanceService] DB update completeWorkOrder failed: ${(err as Error).message}`);
      }
    }
    this.workOrders.set(workOrderId, wo);

    // If linked to a schedule, advance next due date & km
    if (wo.scheduleId) {
      if (this.dbService?.getPool?.()) {
        const sRes = await this.dbService.query<{
          id: string; interval_days: number | string | null; interval_km: number | string | null;
        }>(
          `SELECT id, interval_days, interval_km FROM ast_maintenance_schedules WHERE id = $1 AND tenant_id = $2`,
          [wo.scheduleId, tenantId],
          tenantId,
        );
        if (sRes.rows.length > 0) {
          const sch = sRes.rows[0];
          const intervalDays = sch.interval_days !== null ? Number(sch.interval_days) : null;
          const intervalKm = sch.interval_km !== null ? Number(sch.interval_km) : null;
          const nextDueDate = intervalDays ? new Date(wo.completedAt.getTime() + intervalDays * 86400 * 1000) : null;
          const nextDueKm = intervalKm && wo.odometerReadingKm ? wo.odometerReadingKm + intervalKm : null;
          await this.dbService.query(
            `UPDATE ast_maintenance_schedules SET last_performed_date = $1, last_performed_km = $2, next_due_date = $3, next_due_km = $4, updated_at = $5
             WHERE id = $6 AND tenant_id = $7`,
            [wo.completedAt, wo.odometerReadingKm, nextDueDate, nextDueKm, wo.updatedAt, wo.scheduleId, tenantId],
            tenantId,
          );
        }
      }
      const schedule = this.schedules.get(wo.scheduleId);
      if (schedule && schedule.tenantId === tenantId) {
        schedule.lastPerformedDate = wo.completedAt;
        schedule.lastPerformedKm = wo.odometerReadingKm || null;

        if (schedule.intervalDays) {
          schedule.nextDueDate = new Date(wo.completedAt.getTime() + schedule.intervalDays * 86400 * 1000);
        }
        if (schedule.intervalKm && schedule.lastPerformedKm) {
          schedule.nextDueKm = schedule.lastPerformedKm + schedule.intervalKm;
        }
        schedule.updatedAt = new Date();
        this.schedules.set(schedule.id, schedule);
      }
    }

    // Restore asset status to ACTIVE
    const asset = this.assets.get(wo.assetId);
    if (asset) {
      asset.status = 'ACTIVE';
      this.assets.set(asset.id, asset);
    }

    this.logger.log(`[MaintenanceService] Work order ${wo.workOrderNumber} COMPLETED. Total cost: ${wo.totalCost}`);
    return wo;
  }

  // ==========================================================================
  // Inspections
  // ==========================================================================

  async submitInspection(tenantId: string, dto: CreateInspectionDto): Promise<InspectionRecord> {
    if (this.dbService?.getPool?.()) {
      const check = await this.dbService.query<{ id: string }>(
        `SELECT id FROM ast_assets WHERE id = $1 AND tenant_id = $2`,
        [dto.assetId, tenantId],
        tenantId,
      );
      if (check.rows.length === 0) {
        throw new NotFoundException(`Asset '${dto.assetId}' not found for tenant '${tenantId}'`);
      }
    }
    await this.getAsset(tenantId, dto.assetId);
    const id = `insp_${crypto.randomBytes(8).toString('hex')}`;
    const allPassed = dto.checklist.every((c) => c.passed);

    const record: InspectionRecord = {
      id,
      tenantId,
      assetId: dto.assetId,
      inspectorId: dto.inspectorId,
      odometerKm: dto.odometerKm,
      checklist: dto.checklist,
      allPassed,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO ast_inspections (id, tenant_id, asset_id, inspector_id, odometer_km, checklist, all_passed, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [id, tenantId, record.assetId, record.inspectorId, record.odometerKm, JSON.stringify(record.checklist), record.allPassed, record.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[MaintenanceService] DB insert ast_inspections failed: ${(err as Error).message}`);
      }
    }

    const list = this.inspections.get(dto.assetId) || [];
    list.push(record);
    this.inspections.set(dto.assetId, list);

    // Update odometer if higher
    await this.updateOdometer(tenantId, dto.assetId, dto.odometerKm);

    this.logger.log(`[MaintenanceService] Submitted Inspection for asset ${dto.assetId} (Passed: ${allPassed})`);
    return record;
  }

  // ==========================================================================
  // Lookups
  // ==========================================================================

  async getAsset(tenantId: string, assetId: string): Promise<AssetRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        asset_code: string;
        asset_name: string;
        category: any;
        vehicle_id: string | null;
        purchase_date: Date;
        purchase_cost: string | number;
        salvage_value: string | number;
        useful_life_months: number;
        depreciation_method: any;
        current_value: string | number;
        status: any;
        current_odometer_km: number;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, asset_code, asset_name, category, vehicle_id, purchase_date, purchase_cost,
                salvage_value, useful_life_months, depreciation_method, current_value, status, current_odometer_km, created_at, updated_at
         FROM ast_assets
         WHERE id = $1 AND tenant_id = $2`,
        [assetId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Asset '${assetId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        assetCode: r.asset_code,
        assetName: r.asset_name,
        category: r.category,
        vehicleId: r.vehicle_id || undefined,
        purchaseDate: new Date(r.purchase_date),
        purchaseCost: Number(r.purchase_cost),
        salvageValue: Number(r.salvage_value),
        usefulLifeMonths: Number(r.useful_life_months),
        depreciationMethod: r.depreciation_method || 'STRAIGHT_LINE',
        currentValue: Number(r.current_value),
        status: r.status,
        currentOdometerKm: Number(r.current_odometer_km),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const asset = this.assets.get(assetId);
    if (!asset || asset.tenantId !== tenantId) {
      throw new NotFoundException(`Asset '${assetId}' not found for tenant '${tenantId}'`);
    }
    return asset;
  }

  async listAssets(tenantId: string): Promise<AssetRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        asset_code: string;
        asset_name: string;
        category: any;
        vehicle_id: string | null;
        purchase_date: Date;
        purchase_cost: string | number;
        salvage_value: string | number;
        useful_life_months: number;
        depreciation_method: any;
        current_value: string | number;
        status: any;
        current_odometer_km: number;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, asset_code, asset_name, category, vehicle_id, purchase_date, purchase_cost,
                salvage_value, useful_life_months, depreciation_method, current_value, status, current_odometer_km, created_at, updated_at
         FROM ast_assets
         WHERE tenant_id = $1
         ORDER BY asset_code ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        assetCode: r.asset_code,
        assetName: r.asset_name,
        category: r.category,
        vehicleId: r.vehicle_id || undefined,
        purchaseDate: new Date(r.purchase_date),
        purchaseCost: Number(r.purchase_cost),
        salvageValue: Number(r.salvage_value),
        usefulLifeMonths: Number(r.useful_life_months),
        depreciationMethod: r.depreciation_method || 'STRAIGHT_LINE',
        currentValue: Number(r.current_value),
        status: r.status,
        currentOdometerKm: Number(r.current_odometer_km),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.assets.values()).filter((a) => a.tenantId === tenantId);
  }

  async getWorkOrder(tenantId: string, workOrderId: string): Promise<MaintenanceWorkOrderRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        work_order_number: string;
        asset_id: string;
        schedule_id: string | null;
        description: string;
        status: any;
        labor_cost: number | string;
        parts_cost: number | string;
        total_cost: number | string;
        parts_used: any;
        odometer_reading_km: number | string | null;
        completed_at: Date | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, work_order_number, asset_id, schedule_id, description, status,
                labor_cost, parts_cost, total_cost, parts_used, odometer_reading_km, completed_at, created_at, updated_at
         FROM ast_work_orders WHERE id = $1 AND tenant_id = $2`,
        [workOrderId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Work order '${workOrderId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        workOrderNumber: r.work_order_number,
        assetId: r.asset_id,
        scheduleId: r.schedule_id || null,
        description: r.description,
        status: r.status,
        laborCost: Number(r.labor_cost || 0),
        partsCost: Number(r.parts_cost || 0),
        totalCost: Number(r.total_cost || 0),
        partsUsed: typeof r.parts_used === 'string' ? JSON.parse(r.parts_used) : (r.parts_used || []),
        odometerReadingKm: r.odometer_reading_km !== null ? Number(r.odometer_reading_km) : null,
        completedAt: r.completed_at ? new Date(r.completed_at) : null,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const wo = this.workOrders.get(workOrderId);
    if (!wo || wo.tenantId !== tenantId) {
      throw new NotFoundException(`Work order '${workOrderId}' not found for tenant '${tenantId}'`);
    }
    return wo;
  }

  async listWorkOrders(tenantId: string): Promise<MaintenanceWorkOrderRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        work_order_number: string;
        asset_id: string;
        schedule_id: string | null;
        description: string;
        status: any;
        labor_cost: number | string;
        parts_cost: number | string;
        total_cost: number | string;
        parts_used: any;
        odometer_reading_km: number | string | null;
        completed_at: Date | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, work_order_number, asset_id, schedule_id, description, status,
                labor_cost, parts_cost, total_cost, parts_used, odometer_reading_km, completed_at, created_at, updated_at
         FROM ast_work_orders WHERE tenant_id = $1 ORDER BY created_at DESC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        workOrderNumber: r.work_order_number,
        assetId: r.asset_id,
        scheduleId: r.schedule_id || null,
        description: r.description,
        status: r.status,
        laborCost: Number(r.labor_cost || 0),
        partsCost: Number(r.parts_cost || 0),
        totalCost: Number(r.total_cost || 0),
        partsUsed: typeof r.parts_used === 'string' ? JSON.parse(r.parts_used) : (r.parts_used || []),
        odometerReadingKm: r.odometer_reading_km !== null ? Number(r.odometer_reading_km) : null,
        completedAt: r.completed_at ? new Date(r.completed_at) : null,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.workOrders.values()).filter((w) => w.tenantId === tenantId);
  }
}
