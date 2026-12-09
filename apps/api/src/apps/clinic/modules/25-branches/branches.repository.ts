/**
 * @fileoverview Multi-Branch Clinic CRUD Repository (Module 25)
 * @module apps/clinic/modules/25-branches/branches.repository
 */

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

export interface CreateBranchInput {
  code?: string;
  name: string;
  locationType?: string;
  email?: string;
  phone?: string;
  address?: string;
  address2?: string;
  country?: string;
  state?: string;
  city?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  geofenceRadiusMeters?: number;
  isDefault?: boolean;
  isActive?: boolean;
  imageUrl?: string;
}

export interface BranchRecord {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  address: string | null;
  address2: string | null;
  phone: string | null;
  email: string | null;
  location_type: string;
  country: string | null;
  state: string | null;
  city: string | null;
  pincode: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
  geofence_radius_meters: number;
  is_default: boolean;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class BranchesRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async createBranch(tenantId: string, input: CreateBranchInput): Promise<BranchRecord> {
    const id = `br_${crypto.randomBytes(6).toString('hex')}`;
    const code = (input.code || `BR-${crypto.randomBytes(2).toString('hex').toUpperCase()}`).trim();

    if (input.isDefault) {
      await this.dbService.query(`UPDATE cln_branches SET is_default = false WHERE tenant_id = $1`, [tenantId], tenantId);
    }

    const res = await this.dbService.query<BranchRecord>(
      `INSERT INTO cln_branches
       (id, tenant_id, code, name, location_type, email, phone, address, address2, country, state, city, pincode, latitude, longitude, geofence_radius_meters, is_default, image_url, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
       RETURNING *`,
      [
        id,
        tenantId,
        code,
        input.name,
        input.locationType || 'Both',
        input.email || null,
        input.phone || null,
        input.address || null,
        input.address2 || null,
        input.country || 'United States',
        input.state || null,
        input.city || null,
        input.pincode || null,
        input.latitude ?? null,
        input.longitude ?? null,
        input.geofenceRadiusMeters ?? 250,
        Boolean(input.isDefault),
        input.imageUrl || null,
        input.isActive !== false,
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateBranch(tenantId: string, id: string, patch: Partial<CreateBranchInput>): Promise<BranchRecord> {
    if (patch.isDefault) {
      await this.dbService.query(
        `UPDATE cln_branches SET is_default = false WHERE tenant_id = $1 AND id <> $2`,
        [tenantId, id],
        tenantId,
      );
    }
    const res = await this.dbService.query<BranchRecord>(
      `UPDATE cln_branches SET
        name = COALESCE($3, name),
        location_type = COALESCE($4, location_type),
        email = COALESCE($5, email),
        phone = COALESCE($6, phone),
        address = COALESCE($7, address),
        address2 = COALESCE($8, address2),
        country = COALESCE($9, country),
        state = COALESCE($10, state),
        city = COALESCE($11, city),
        pincode = COALESCE($12, pincode),
        latitude = COALESCE($13, latitude),
        longitude = COALESCE($14, longitude),
        geofence_radius_meters = COALESCE($15, geofence_radius_meters),
        is_default = COALESCE($16, is_default),
        is_active = COALESCE($17, is_active),
        image_url = COALESCE($18, image_url),
        updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2
       RETURNING *`,
      [
        id,
        tenantId,
        patch.name ?? null,
        patch.locationType ?? null,
        patch.email ?? null,
        patch.phone ?? null,
        patch.address ?? null,
        patch.address2 ?? null,
        patch.country ?? null,
        patch.state ?? null,
        patch.city ?? null,
        patch.pincode ?? null,
        patch.latitude ?? null,
        patch.longitude ?? null,
        patch.geofenceRadiusMeters ?? null,
        patch.isDefault ?? null,
        patch.isActive ?? null,
        patch.imageUrl ?? null,
      ],
      tenantId,
    );
    if (!res.rows[0]) {
      throw new NotFoundException(`Branch '${id}' not found`);
    }
    return res.rows[0];
  }

  async deleteBranch(tenantId: string, id: string): Promise<{ success: boolean }> {
    try {
      const res = await this.dbService.query(
        `DELETE FROM cln_branches WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        tenantId,
      );
      if ((res.rowCount || 0) === 0) {
        throw new NotFoundException(`Branch '${id}' not found`);
      }
      return { success: true };
    } catch (err) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23503') {
        throw new ConflictException(
          'Branch cannot be deleted while encounters, appointments, or staff are linked to it. Deactivate it instead.',
        );
      }
      throw err;
    }
  }
}
