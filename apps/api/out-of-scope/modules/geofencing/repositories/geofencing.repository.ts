/**
 * @fileoverview Enterprise Repository for Geofencing & Spatial Boundaries
 * @module modules/geofencing/repositories/geofencing.repository
 * @description
 * High-performance repository managing spatial zones, subject presence state, and audit logs:
 * - In-memory multi-tenant cache for microsecond-latency GPS ping evaluation
 * - Optional transactional PostgreSQL backing with Row-Level Security (RLS)
 *
 * @enterprise-standard High-Cohesion Separation of Concerns Standard
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import {
  GeofenceZone,
  SubjectGeofenceState,
  GeofenceEventLog,
  SubjectType,
  DwellReportItem,
} from '../geofencing.types';

@Injectable()
export class GeofencingRepository {
  private readonly logger = new Logger(GeofencingRepository.name);

  // In-memory tenant-isolated stores for ultra-fast spatial evaluation
  private readonly zones = new Map<string, GeofenceZone>(); // key: `${tenantId}:${zoneId}`
  private readonly states = new Map<string, SubjectGeofenceState>(); // key: `${tenantId}:${subjectType}:${subjectId}:${geofenceId}`
  private readonly eventLogs: GeofenceEventLog[] = [];

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // ==========================================================================
  // Geofence Zones
  // ==========================================================================

  async saveZone(zone: GeofenceZone): Promise<GeofenceZone> {
    const key = `${zone.tenantId}:${zone.id}`;
    this.zones.set(key, { ...zone });

    if (this.dbService) {
      try {
        await this.dbService.query(
          `INSERT INTO geo_zones (
            id, tenant_id, name, code, description, fence_type, geometry,
            center_latitude, center_longitude, radius_meters, bounding_box,
            color, stroke_color, speed_limit_kmh, dwell_threshold_minutes,
            trigger_on_entry, trigger_on_exit, is_restricted, allowed_roles,
            status, metadata, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
          ON CONFLICT (tenant_id, code) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            fence_type = EXCLUDED.fence_type,
            geometry = EXCLUDED.geometry,
            center_latitude = EXCLUDED.center_latitude,
            center_longitude = EXCLUDED.center_longitude,
            radius_meters = EXCLUDED.radius_meters,
            bounding_box = EXCLUDED.bounding_box,
            color = EXCLUDED.color,
            stroke_color = EXCLUDED.stroke_color,
            speed_limit_kmh = EXCLUDED.speed_limit_kmh,
            dwell_threshold_minutes = EXCLUDED.dwell_threshold_minutes,
            trigger_on_entry = EXCLUDED.trigger_on_entry,
            trigger_on_exit = EXCLUDED.trigger_on_exit,
            is_restricted = EXCLUDED.is_restricted,
            allowed_roles = EXCLUDED.allowed_roles,
            status = EXCLUDED.status,
            metadata = EXCLUDED.metadata,
            updated_at = EXCLUDED.updated_at`,
          [
            zone.id,
            zone.tenantId,
            zone.name,
            zone.code,
            zone.description || null,
            zone.fenceType,
            JSON.stringify(zone.geometry),
            zone.centerLatitude ?? null,
            zone.centerLongitude ?? null,
            zone.radiusMeters ?? null,
            zone.boundingBox ? JSON.stringify(zone.boundingBox) : null,
            zone.color || '#3B82F6',
            zone.strokeColor || '#1D4ED8',
            zone.speedLimitKmh ?? null,
            zone.dwellThresholdMinutes ?? null,
            zone.triggerOnEntry,
            zone.triggerOnExit,
            zone.isRestricted,
            JSON.stringify(zone.allowedRoles),
            zone.status,
            JSON.stringify(zone.metadata || {}),
            zone.createdAt,
            zone.updatedAt,
          ],
        );
      } catch (err) {
        this.logger.warn(`Failed to persist geo_zone to PostgreSQL: ${(err as Error).message}`);
      }
    }

    return { ...zone };
  }

  async findZonesByTenant(tenantId: string): Promise<GeofenceZone[]> {
    const list: GeofenceZone[] = [];
    for (const [key, zone] of this.zones.entries()) {
      if (key.startsWith(`${tenantId}:`)) {
        list.push({ ...zone });
      }
    }
    return list;
  }

  async findActiveZonesByTenant(tenantId: string): Promise<GeofenceZone[]> {
    const list = await this.findZonesByTenant(tenantId);
    return list.filter((z) => z.status === 'ACTIVE');
  }

  async findZoneById(tenantId: string, zoneId: string): Promise<GeofenceZone | null> {
    const key = `${tenantId}:${zoneId}`;
    const found = this.zones.get(key);
    return found ? { ...found } : null;
  }

  async deleteZone(tenantId: string, zoneId: string): Promise<boolean> {
    const key = `${tenantId}:${zoneId}`;
    const deleted = this.zones.delete(key);
    if (this.dbService && deleted) {
      try {
        await this.dbService.query(`DELETE FROM geo_zones WHERE tenant_id = $1 AND id = $2`, [tenantId, zoneId]);
      } catch (err) {
        this.logger.warn(`Failed to delete geo_zone from PostgreSQL: ${(err as Error).message}`);
      }
    }
    return deleted;
  }

  // ==========================================================================
  // Subject Presence States
  // ==========================================================================

  async saveSubjectState(state: SubjectGeofenceState): Promise<SubjectGeofenceState> {
    const key = `${state.tenantId}:${state.subjectType}:${state.subjectId}:${state.geofenceId}`;
    this.states.set(key, { ...state });

    if (this.dbService) {
      try {
        await this.dbService.query(
          `INSERT INTO geo_subject_states (
            id, tenant_id, subject_type, subject_id, subject_name, geofence_id,
            is_inside, entered_at, exited_at, dwell_duration_minutes,
            last_ping_latitude, last_ping_longitude, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
          ON CONFLICT (tenant_id, subject_type, subject_id, geofence_id) DO UPDATE SET
            subject_name = EXCLUDED.subject_name,
            is_inside = EXCLUDED.is_inside,
            entered_at = EXCLUDED.entered_at,
            exited_at = EXCLUDED.exited_at,
            dwell_duration_minutes = EXCLUDED.dwell_duration_minutes,
            last_ping_latitude = EXCLUDED.last_ping_latitude,
            last_ping_longitude = EXCLUDED.last_ping_longitude,
            updated_at = EXCLUDED.updated_at`,
          [
            state.id,
            state.tenantId,
            state.subjectType,
            state.subjectId,
            state.subjectName || null,
            state.geofenceId,
            state.isInside,
            state.enteredAt || null,
            state.exitedAt || null,
            state.dwellDurationMinutes ?? null,
            state.lastPingLatitude ?? null,
            state.lastPingLongitude ?? null,
            state.createdAt,
            state.updatedAt,
          ],
        );
      } catch (err) {
        this.logger.warn(`Failed to persist geo_subject_state to PostgreSQL: ${(err as Error).message}`);
      }
    }

    return { ...state };
  }

  async findSubjectStates(
    tenantId: string,
    subjectType: SubjectType,
    subjectId: string,
  ): Promise<Map<string, SubjectGeofenceState>> {
    const map = new Map<string, SubjectGeofenceState>();
    const prefix = `${tenantId}:${subjectType}:${subjectId}:`;
    for (const [key, state] of this.states.entries()) {
      if (key.startsWith(prefix)) {
        map.set(state.geofenceId, { ...state });
      }
    }
    return map;
  }

  async findInsideStatesByTenant(tenantId: string): Promise<SubjectGeofenceState[]> {
    const list: SubjectGeofenceState[] = [];
    for (const [key, state] of this.states.entries()) {
      if (key.startsWith(`${tenantId}:`) && state.isInside) {
        list.push({ ...state });
      }
    }
    return list;
  }

  // ==========================================================================
  // Geofence Event Logs
  // ==========================================================================

  async saveEventLog(event: GeofenceEventLog): Promise<GeofenceEventLog> {
    this.eventLogs.push({ ...event });

    if (this.dbService) {
      try {
        await this.dbService.query(
          `INSERT INTO geo_event_logs (
            id, tenant_id, event_type, subject_type, subject_id, subject_name,
            subject_role, geofence_id, geofence_name, latitude, longitude,
            speed_kmh, dwell_duration_minutes, metadata, occurred_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
          [
            event.id,
            event.tenantId,
            event.eventType,
            event.subjectType,
            event.subjectId,
            event.subjectName || null,
            event.subjectRole || null,
            event.geofenceId,
            event.geofenceName,
            event.latitude,
            event.longitude,
            event.speedKmh ?? null,
            event.dwellDurationMinutes ?? null,
            JSON.stringify(event.metadata || {}),
            event.occurredAt,
          ],
        );
      } catch (err) {
        this.logger.warn(`Failed to persist geo_event_log to PostgreSQL: ${(err as Error).message}`);
      }
    }

    return { ...event };
  }

  async findEventsByTenant(
    tenantId: string,
    filters?: {
      subjectId?: string;
      geofenceId?: string;
      eventType?: string;
      from?: string;
      to?: string;
      limit?: number;
      offset?: number;
    },
  ): Promise<{ events: GeofenceEventLog[]; total: number }> {
    let matches = this.eventLogs.filter((e) => e.tenantId === tenantId);

    if (filters?.subjectId) {
      matches = matches.filter((e) => e.subjectId === filters.subjectId);
    }
    if (filters?.geofenceId) {
      matches = matches.filter((e) => e.geofenceId === filters.geofenceId);
    }
    if (filters?.eventType) {
      matches = matches.filter((e) => e.eventType === filters.eventType);
    }
    if (filters?.from) {
      const fromTime = new Date(filters.from).getTime();
      matches = matches.filter((e) => new Date(e.occurredAt).getTime() >= fromTime);
    }
    if (filters?.to) {
      const toTime = new Date(filters.to).getTime();
      matches = matches.filter((e) => new Date(e.occurredAt).getTime() <= toTime);
    }

    matches.sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());

    const total = matches.length;
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 50;
    const paginated = matches.slice(offset, offset + limit);

    return { events: paginated, total };
  }

  async getDwellReportData(tenantId: string, from?: string, to?: string): Promise<DwellReportItem[]> {
    const exitEvents = this.eventLogs.filter(
      (e) =>
        e.tenantId === tenantId &&
        e.eventType === 'EXITED' &&
        e.dwellDurationMinutes !== undefined &&
        e.dwellDurationMinutes !== null,
    );

    let filtered = exitEvents;
    if (from) {
      const f = new Date(from).getTime();
      filtered = filtered.filter((e) => new Date(e.occurredAt).getTime() >= f);
    }
    if (to) {
      const t = new Date(to).getTime();
      filtered = filtered.filter((e) => new Date(e.occurredAt).getTime() <= t);
    }

    const byZone = new Map<string, { name: string; dwells: number[] }>();

    for (const ev of filtered) {
      const existing = byZone.get(ev.geofenceId) || { name: ev.geofenceName, dwells: [] };
      existing.dwells.push(ev.dwellDurationMinutes || 0);
      byZone.set(ev.geofenceId, existing);
    }

    const results: DwellReportItem[] = [];
    for (const [geofenceId, data] of byZone.entries()) {
      const count = data.dwells.length;
      const total = data.dwells.reduce((sum, d) => sum + d, 0);
      const avg = count > 0 ? Math.round((total / count) * 10) / 10 : 0;
      const min = count > 0 ? Math.min(...data.dwells) : 0;
      const max = count > 0 ? Math.max(...data.dwells) : 0;

      results.push({
        geofenceId,
        geofenceName: data.name,
        visitCount: count,
        avgDwellMinutes: avg,
        minDwellMinutes: min,
        maxDwellMinutes: max,
        totalDwellMinutes: Math.round(total * 10) / 10,
      });
    }

    results.sort((a, b) => b.visitCount - a.visitCount);
    return results;
  }
}
