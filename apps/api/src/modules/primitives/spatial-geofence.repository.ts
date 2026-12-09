/**
 * @fileoverview Spatial & Geofence Persistence Repository
 * @module modules/primitives/spatial-geofence.repository
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';

export interface GeoZoneRecord {
  id: string;
  tenant_id: string;
  branch_id: string | null;
  name: string;
  code: string;
  description: string | null;
  fence_type: 'CIRCLE' | 'POLYGON';
  geometry: Array<{ lat: number; lon: number }>;
  center_latitude: string | number | null;
  center_longitude: string | number | null;
  radius_meters: string | number | null;
  is_restricted: boolean;
  status: string;
  created_at: string;
}

export interface GeoEventRecord {
  id: string;
  tenant_id: string;
  event_type: string;
  subject_type: string;
  subject_id: string;
  subject_name: string | null;
  geofence_id: string;
  geofence_name: string;
  latitude: string | number;
  longitude: string | number;
  metadata: Record<string, unknown>;
  occurred_at: string;
}

@Injectable()
export class SpatialGeofenceRepository {
  private readonly logger = new Logger(SpatialGeofenceRepository.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  async createZone(tenantId: string, input: {
    branchId?: string;
    name: string;
    code: string;
    description?: string;
    fenceType: 'CIRCLE' | 'POLYGON';
    geometry?: Array<{ lat: number; lon: number }>;
    centerLatitude?: number;
    centerLongitude?: number;
    radiusMeters?: number;
    isRestricted?: boolean;
  }): Promise<GeoZoneRecord> {
    if (!this.dbService?.getPool?.()) {
      throw new Error('Database pool unavailable for geofence zone persistence');
    }
    const id = `gz_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<GeoZoneRecord>(
      `INSERT INTO geo_zones
       (id, tenant_id, branch_id, name, code, description, fence_type, geometry, center_latitude, center_longitude, radius_meters, is_restricted, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'ACTIVE')
       ON CONFLICT (tenant_id, code) DO UPDATE
       SET name = EXCLUDED.name,
           branch_id = COALESCE(EXCLUDED.branch_id, geo_zones.branch_id),
           description = EXCLUDED.description,
           fence_type = EXCLUDED.fence_type,
           geometry = EXCLUDED.geometry,
           center_latitude = EXCLUDED.center_latitude,
           center_longitude = EXCLUDED.center_longitude,
           radius_meters = EXCLUDED.radius_meters,
           is_restricted = EXCLUDED.is_restricted,
           updated_at = NOW()
       RETURNING *`,
      [
        id,
        tenantId,
        input.branchId || null,
        input.name,
        input.code.toUpperCase(),
        input.description || null,
        input.fenceType,
        JSON.stringify(input.geometry || []),
        input.centerLatitude ?? null,
        input.centerLongitude ?? null,
        input.radiusMeters ?? 250,
        Boolean(input.isRestricted),
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async listZones(tenantId: string): Promise<GeoZoneRecord[]> {
    if (!this.dbService?.getPool?.()) return [];
    const res = await this.dbService.query<GeoZoneRecord>(
      `SELECT * FROM geo_zones WHERE tenant_id = $1 AND status = 'ACTIVE' ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async findZoneById(tenantId: string, zoneId: string): Promise<GeoZoneRecord | null> {
    if (!this.dbService?.getPool?.()) return null;
    const res = await this.dbService.query<GeoZoneRecord>(
      `SELECT * FROM geo_zones WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [zoneId, tenantId],
      tenantId,
    );
    return res.rows[0] || null;
  }

  async deleteZone(tenantId: string, zoneId: string): Promise<boolean> {
    if (!this.dbService?.getPool?.()) return false;
    const res = await this.dbService.query(
      `DELETE FROM geo_zones WHERE id = $1 AND tenant_id = $2`,
      [zoneId, tenantId],
      tenantId,
    );
    return (res.rowCount || 0) > 0;
  }

  async recordCheckInEvent(tenantId: string, input: {
    zoneId: string;
    zoneName: string;
    subjectType: string;
    subjectId: string;
    subjectName?: string;
    subjectRole?: string;
    eventType: 'CHECK_IN_INSIDE' | 'CHECK_IN_OUTSIDE';
    isInside: boolean;
    latitude: number;
    longitude: number;
    distanceMeters: number;
  }): Promise<string> {
    if (!this.dbService?.getPool?.()) return `evt_${crypto.randomBytes(6).toString('hex')}`;
    const stateId = `gs_${crypto.randomBytes(6).toString('hex')}`;
    await this.dbService.query(
      `INSERT INTO geo_subject_states
       (id, tenant_id, subject_type, subject_id, subject_name, geofence_id, is_inside, entered_at, last_ping_latitude, last_ping_longitude)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7 THEN NOW() ELSE NULL END, $8, $9)
       ON CONFLICT (tenant_id, subject_type, subject_id, geofence_id) DO UPDATE
       SET is_inside = EXCLUDED.is_inside,
           last_ping_latitude = EXCLUDED.last_ping_latitude,
           last_ping_longitude = EXCLUDED.last_ping_longitude,
           entered_at = CASE WHEN EXCLUDED.is_inside THEN NOW() ELSE geo_subject_states.entered_at END,
           exited_at = CASE WHEN NOT EXCLUDED.is_inside THEN NOW() ELSE geo_subject_states.exited_at END,
           updated_at = NOW()`,
      [
        stateId,
        tenantId,
        input.subjectType,
        input.subjectId,
        input.subjectName || input.subjectId,
        input.zoneId,
        input.isInside,
        input.latitude,
        input.longitude,
      ],
      tenantId,
    );

    const eventId = `gevt_${crypto.randomBytes(6).toString('hex')}`;
    await this.dbService.query(
      `INSERT INTO geo_event_logs
       (id, tenant_id, event_type, subject_type, subject_id, subject_name, subject_role, geofence_id, geofence_name, latitude, longitude, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        eventId,
        tenantId,
        input.eventType,
        input.subjectType,
        input.subjectId,
        input.subjectName || input.subjectId,
        input.subjectRole || null,
        input.zoneId,
        input.zoneName,
        input.latitude,
        input.longitude,
        JSON.stringify({ distanceMeters: input.distanceMeters, isInside: input.isInside }),
      ],
      tenantId,
    );
    this.logger.log(`[SpatialGeofence] Recorded ${input.eventType} for ${input.subjectId} on zone ${input.zoneId}`);
    return eventId;
  }

  async listEvents(tenantId: string, zoneId?: string): Promise<GeoEventRecord[]> {
    if (!this.dbService?.getPool?.()) return [];
    const params: unknown[] = [tenantId];
    const filter = zoneId ? `AND geofence_id = $2` : '';
    if (zoneId) params.push(zoneId);
    const res = await this.dbService.query<GeoEventRecord>(
      `SELECT * FROM geo_event_logs WHERE tenant_id = $1 ${filter} ORDER BY occurred_at DESC LIMIT 100`,
      params,
      tenantId,
    );
    return res.rows;
  }
}
