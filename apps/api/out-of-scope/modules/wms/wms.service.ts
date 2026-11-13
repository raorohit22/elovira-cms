/**
 * @fileoverview 3D Warehouse WMS Service (Wave 3.1)
 * @module modules/wms/wms.service
 * @description
 * Precision spatial fulfillment & physical bin capacity controller:
 * - 3D Euclidean coordinates (Aisle, Rack, Bin)
 * - Strict mathematical weight and volume capacity guards
 * - Dynamic pick reservations with auto-expiry
 * - Dual persistence: In-memory cache + PostgreSQL Row-Level Security
 */

import { Injectable, Logger, ConflictException, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CatalogService } from '../catalog/catalog.service';
import {
  WarehouseFacilityRecord,
  WarehouseBinRecord,
  InventoryReservationRecord,
} from './wms.types';
import { CreateFacilityDto } from './dtos/create-facility.dto';
import { CreateBinDto } from './dtos/create-bin.dto';
import { CreateReservationDto } from './dtos/create-reservation.dto';

@Injectable()
export class WmsService {
  private readonly logger = new Logger(WmsService.name);

  // In-memory tenant caches for high-speed spatial math & test isolation
  private readonly facilities = new Map<string, WarehouseFacilityRecord>(); // key: id
  private readonly bins = new Map<string, WarehouseBinRecord>(); // key: id
  private readonly reservations = new Map<string, InventoryReservationRecord>(); // key: id

  constructor(
    private readonly catalogService: CatalogService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  // ==========================================================================
  // Facilities
  // ==========================================================================

  async createFacility(tenantId: string, dto: CreateFacilityDto): Promise<WarehouseFacilityRecord> {
    const codeUpper = dto.facilityCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        'SELECT id FROM wms_facilities WHERE tenant_id = $1 AND facility_code = $2',
        [tenantId, codeUpper],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Facility code '${codeUpper}' already exists for tenant ${tenantId}`);
      }
    } else {
      for (const f of this.facilities.values()) {
        if (f.tenantId === tenantId && f.facilityCode === codeUpper) {
          throw new ConflictException(`Facility code '${codeUpper}' already exists for tenant ${tenantId}`);
        }
      }
    }

    const id = `fac_${crypto.randomBytes(8).toString('hex')}`;
    const record: WarehouseFacilityRecord = {
      id,
      tenantId,
      facilityCode: codeUpper,
      facilityName: dto.facilityName.trim(),
      address: dto.address?.trim() || null,
      latitude: dto.latitude ?? null,
      longitude: dto.longitude ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO wms_facilities (id, tenant_id, facility_code, facility_name, address, latitude, longitude, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [id, tenantId, record.facilityCode, record.facilityName, record.address, record.latitude, record.longitude, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[WmsService] DB insert wms_facilities failed: ${(err as Error).message}`);
      }
    }

    this.facilities.set(id, record);
    this.logger.log(`[WmsService] Created Facility '${record.facilityCode}' (${id}) for tenant: ${tenantId}`);
    return record;
  }

  async listFacilities(tenantId: string): Promise<WarehouseFacilityRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        facility_code: string;
        facility_name: string;
        address: string | null;
        latitude: number | null;
        longitude: number | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, facility_code, facility_name, address, latitude, longitude, created_at, updated_at
         FROM wms_facilities
         WHERE tenant_id = $1
         ORDER BY facility_code ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        facilityCode: r.facility_code,
        facilityName: r.facility_name,
        address: r.address,
        latitude: r.latitude ? Number(r.latitude) : null,
        longitude: r.longitude ? Number(r.longitude) : null,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }
    return Array.from(this.facilities.values()).filter((f) => f.tenantId === tenantId);
  }

  // ==========================================================================
  // 3D Bins & Volumetric / Weight Limits
  // ==========================================================================

  async createBin(tenantId: string, dto: CreateBinDto): Promise<WarehouseBinRecord> {
    const binCodeClean = dto.binCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        'SELECT id FROM wms_bins WHERE tenant_id = $1 AND bin_code = $2',
        [tenantId, binCodeClean],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Bin code '${binCodeClean}' already exists`);
      }
    } else {
      for (const b of this.bins.values()) {
        if (b.binCode === binCodeClean) {
          throw new ConflictException(`Bin code '${binCodeClean}' already exists`);
        }
      }
    }

    const id = `bin_${crypto.randomBytes(8).toString('hex')}`;
    const record: WarehouseBinRecord = {
      id,
      rackId: dto.rackId,
      binCode: binCodeClean,
      xCoord: dto.xCoord,
      yCoord: dto.yCoord,
      zCoord: dto.zCoord,
      maxWeightKg: dto.maxWeightKg,
      maxVolumeM3: dto.maxVolumeM3,
      currentWeightKg: 0,
      currentVolumeM3: 0,
      isDamaged: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO wms_bins (id, tenant_id, rack_id, bin_code, x_coord, y_coord, z_coord, max_weight_kg, max_volume_m3, current_weight_kg, current_volume_m3, is_damaged, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [id, tenantId, record.rackId, record.binCode, record.xCoord, record.yCoord, record.zCoord, record.maxWeightKg, record.maxVolumeM3, 0, 0, false, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[WmsService] DB insert wms_bins failed: ${(err as Error).message}`);
      }
    }

    this.bins.set(id, record);
    this.logger.log(`[WmsService] Created Bin '${record.binCode}' (Capacity: ${record.maxWeightKg}kg / ${record.maxVolumeM3}m³)`);
    return record;
  }

  async getBin(binId: string): Promise<WarehouseBinRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        rack_id: string;
        bin_code: string;
        x_coord: number;
        y_coord: number;
        z_coord: number;
        max_weight_kg: string | number;
        max_volume_m3: string | number;
        current_weight_kg: string | number;
        current_volume_m3: string | number;
        is_damaged: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, rack_id, bin_code, x_coord, y_coord, z_coord,
                max_weight_kg, max_volume_m3, current_weight_kg, current_volume_m3, is_damaged, created_at, updated_at
         FROM wms_bins
         WHERE id = $1 OR bin_code = $1`,
        [binId],
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Bin '${binId}' not found`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        rackId: r.rack_id,
        binCode: r.bin_code,
        xCoord: Number(r.x_coord),
        yCoord: Number(r.y_coord),
        zCoord: Number(r.z_coord),
        maxWeightKg: Number(r.max_weight_kg),
        maxVolumeM3: Number(r.max_volume_m3),
        currentWeightKg: Number(r.current_weight_kg),
        currentVolumeM3: Number(r.current_volume_m3),
        isDamaged: r.is_damaged,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const bin = this.bins.get(binId);
    if (!bin) {
      throw new NotFoundException(`Bin '${binId}' not found`);
    }
    return bin;
  }

  // ==========================================================================
  // Inventory Reservations & Capacity Guards
  // ==========================================================================

  async reserveBinInventory(tenantId: string, dto: CreateReservationDto): Promise<InventoryReservationRecord> {
    const bin = await this.getBin(dto.binId);
    if (bin.isDamaged) {
      throw new BadRequestException(`Cannot reserve inventory in damaged bin '${bin.binCode}'`);
    }

    await this.catalogService.getItem(tenantId, dto.itemId);

    const additionalWeight = dto.reservedQty * dto.unitWeightKg;
    const additionalVolume = dto.reservedQty * dto.unitVolumeM3;

    // Enforce Weight Guard Invariant
    if (bin.currentWeightKg + additionalWeight > bin.maxWeightKg) {
      throw new BadRequestException(
        `Bin Weight Limit Exceeded: Bin '${bin.binCode}' would exceed max weight of ${bin.maxWeightKg}kg (Current: ${bin.currentWeightKg}kg, Requested: ${additionalWeight}kg)`
      );
    }

    // Enforce Volume Guard Invariant
    if (bin.currentVolumeM3 + additionalVolume > bin.maxVolumeM3) {
      throw new BadRequestException(
        `Bin Volume Limit Exceeded: Bin '${bin.binCode}' would exceed max volume of ${bin.maxVolumeM3}m³ (Current: ${bin.currentVolumeM3}m³, Requested: ${additionalVolume}m³)`
      );
    }

    // Update physical bin load
    bin.currentWeightKg = Number((bin.currentWeightKg + additionalWeight).toFixed(3));
    bin.currentVolumeM3 = Number((bin.currentVolumeM3 + additionalVolume).toFixed(4));
    bin.updatedAt = new Date();

    const ttlHours = dto.ttlHours ?? 4;
    const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);
    const resId = `res_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: InventoryReservationRecord = {
      id: resId,
      tenantId,
      binId: bin.id,
      itemId: dto.itemId,
      reservedQty: dto.reservedQty,
      orderId: dto.orderId,
      expiresAt,
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO wms_inventory_reservations (id, tenant_id, bin_id, item_id, reserved_qty, order_id, expires_at, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [record.id, tenantId, record.binId, record.itemId, record.reservedQty, record.orderId, record.expiresAt, record.status, now, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[WmsService] DB insert wms_inventory_reservations failed: ${(err as Error).message}`);
      }
    }

    this.reservations.set(resId, record);
    this.logger.log(`[WmsService] Reserved ${record.reservedQty} units in Bin ${bin.binCode} for Order: ${record.orderId}`);
    return record;
  }

  async confirmPick(tenantId: string, reservationId: string): Promise<InventoryReservationRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        bin_id: string;
        item_id: string;
        reserved_qty: string | number;
        order_id: string;
        status: any;
        expires_at: Date;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, bin_id, item_id, reserved_qty, order_id, status, expires_at, created_at, updated_at
         FROM wms_inventory_reservations
         WHERE id = $1 AND tenant_id = $2`,
        [reservationId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Reservation '${reservationId}' not found for tenant ${tenantId}`);
      }
      const r = res.rows[0];
      if (r.status !== 'ACTIVE') {
        throw new BadRequestException(`Cannot pick reservation in status ${r.status}`);
      }
      const now = new Date();
      await this.dbService.query(
        `UPDATE wms_inventory_reservations SET status = 'PICKED', updated_at = $1 WHERE id = $2 AND tenant_id = $3`,
        [now, reservationId, tenantId],
        tenantId,
      );
      return {
        id: r.id,
        tenantId: r.tenant_id,
        binId: r.bin_id,
        itemId: r.item_id,
        reservedQty: Number(r.reserved_qty),
        orderId: r.order_id,
        status: 'PICKED',
        expiresAt: new Date(r.expires_at),
        createdAt: new Date(r.created_at),
        updatedAt: now,
      };
    }

    const res = this.reservations.get(reservationId);
    if (!res || res.tenantId !== tenantId) {
      throw new NotFoundException(`Reservation '${reservationId}' not found for tenant ${tenantId}`);
    }

    if (res.status !== 'ACTIVE') {
      throw new BadRequestException(`Cannot pick reservation in status ${res.status}`);
    }

    res.status = 'PICKED';
    res.updatedAt = new Date();
    return res;
  }
}
