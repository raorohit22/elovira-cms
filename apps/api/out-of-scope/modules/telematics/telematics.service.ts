import { Injectable, Logger, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import {
  TelemetryPing,
  GeofenceRecord,
  TelemetryAlert,
  VehicleLiveState,
} from './telematics.types';
import { calculateHaversineDistance } from './telematics.calculator';
import { IngestPingDto } from './dtos/ingest-ping.dto';
import { CreateGeofenceDto } from './dtos/create-geofence.dto';

const DEFAULT_SPEED_LIMIT_KMH = 100;

@Injectable()
export class TelematicsService {
  private readonly logger = new Logger(TelematicsService.name);

  // In-memory cache for live telemetry state and ultra-fast ping ingestion
  private readonly liveVehicles = new Map<string, VehicleLiveState>(); // key: vehicleId
  private readonly geofences = new Map<string, GeofenceRecord>(); // key: id
  private readonly alerts = new Map<string, TelemetryAlert>(); // key: id
  private readonly pingsHistory: TelemetryPing[] = [];

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // ==========================================================================
  // GPS Ping Ingestion & Invariant Checks
  // ==========================================================================

  async ingestPing(tenantId: string, dto: IngestPingDto): Promise<{ ping: TelemetryPing; alerts: TelemetryAlert[] }> {
    const id = `png_${crypto.randomBytes(8).toString('hex')}`;
    const recordedAt = dto.recordedAt ? new Date(dto.recordedAt) : new Date();

    const ping: TelemetryPing = {
      id,
      tenantId,
      vehicleId: dto.vehicleId,
      driverId: dto.driverId || null,
      latitude: dto.latitude,
      longitude: dto.longitude,
      speedKmh: dto.speedKmh,
      headingDegrees: dto.headingDegrees,
      altitudeMeters: dto.altitudeMeters || null,
      odometerKm: dto.odometerKm || null,
      fuelPercent: dto.fuelPercent || null,
      engineStatus: dto.engineStatus,
      recordedAt,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tel_pings (id, tenant_id, vehicle_id, driver_id, latitude, longitude, speed_kmh, heading_degrees, altitude_meters, odometer_km, fuel_percent, engine_status, recorded_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
            id,
            tenantId,
            ping.vehicleId,
            ping.driverId,
            ping.latitude,
            ping.longitude,
            ping.speedKmh,
            ping.headingDegrees,
            ping.altitudeMeters,
            ping.odometerKm,
            ping.fuelPercent,
            ping.engineStatus,
            ping.recordedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[TelematicsService] DB insert tel_pings failed: ${(err as Error).message}`);
      }
    }

    this.pingsHistory.push(ping);

    if (this.dbService?.getPool?.()) {
      await this.dbService.query<{ vehicle_id: string }>(
        `SELECT vehicle_id FROM tel_pings WHERE vehicle_id = $1 AND tenant_id = $2 LIMIT 1`,
        [dto.vehicleId, tenantId],
        tenantId,
      );
    }

    // Retrieve or initialize vehicle live state
    let state = this.liveVehicles.get(dto.vehicleId);
    if (!state || state.tenantId !== tenantId) {
      state = {
        vehicleId: dto.vehicleId,
        tenantId,
        lastPing: ping,
        totalPings: 0,
        geofencePresence: {},
      };
    }
    state.lastPing = ping;
    state.totalPings += 1;

    // Check invariants and trigger alerts
    const generatedAlerts: TelemetryAlert[] = [];

    // 1. Speed limit breach
    if (ping.speedKmh > DEFAULT_SPEED_LIMIT_KMH) {
      const alert = await this.createAlert(
        tenantId,
        ping.vehicleId,
        'SPEED_LIMIT_EXCEEDED',
        'HIGH',
        `Vehicle speed of ${ping.speedKmh} km/h exceeded maximum allowed threshold of ${DEFAULT_SPEED_LIMIT_KMH} km/h`,
        ping.latitude,
        ping.longitude,
      );
      generatedAlerts.push(alert);
    }

    // 2. Low fuel warning
    if (ping.fuelPercent !== null && ping.fuelPercent !== undefined && ping.fuelPercent < 10) {
      const alert = await this.createAlert(
        tenantId,
        ping.vehicleId,
        'LOW_FUEL',
        'MEDIUM',
        `Critical low fuel level: ${ping.fuelPercent}%`,
        ping.latitude,
        ping.longitude,
      );
      generatedAlerts.push(alert);
    }

    // 3. Geofence boundary evaluation
    const geofencesToEval = await this.listGeofences(tenantId);
    for (const geo of geofencesToEval) {
      if (geo.tenantId === tenantId) {
        const distMeters = calculateHaversineDistance(
          ping.latitude,
          ping.longitude,
          geo.centerLat,
          geo.centerLng,
        );

        const isInsideNow = distMeters <= geo.radiusMeters;
        const wasInside = state.geofencePresence[geo.id] ?? isInsideNow;

        if (wasInside && !isInsideNow && geo.alertOnExit) {
          const alert = await this.createAlert(
            tenantId,
            ping.vehicleId,
            'GEOFENCE_BREACH',
            'CRITICAL',
            `Vehicle exited geofence '${geo.name}' (Distance: ${distMeters}m > Radius: ${geo.radiusMeters}m)`,
            ping.latitude,
            ping.longitude,
          );
          generatedAlerts.push(alert);
        }

        state.geofencePresence[geo.id] = isInsideNow;
      }
    }

    this.liveVehicles.set(dto.vehicleId, state);
    return { ping, alerts: generatedAlerts };
  }

  // ==========================================================================
  // Geofence Management
  // ==========================================================================

  async createGeofence(tenantId: string, dto: CreateGeofenceDto): Promise<GeofenceRecord> {
    const id = `geo_${crypto.randomBytes(8).toString('hex')}`;
    const record: GeofenceRecord = {
      id,
      tenantId,
      name: dto.name.trim(),
      centerLat: dto.centerLat,
      centerLng: dto.centerLng,
      radiusMeters: dto.radiusMeters,
      alertOnExit: dto.alertOnExit ?? true,
      alertOnEnter: dto.alertOnEnter ?? false,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tel_geofences (id, tenant_id, name, center_lat, center_lng, radius_meters, alert_on_exit, alert_on_enter, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            id,
            tenantId,
            record.name,
            record.centerLat,
            record.centerLng,
            record.radiusMeters,
            record.alertOnExit,
            record.alertOnEnter,
            record.createdAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[TelematicsService] DB insert tel_geofences failed: ${(err as Error).message}`);
      }
    }

    this.geofences.set(id, record);
    this.logger.log(`[TelematicsService] Created Geofence '${record.name}' (${record.radiusMeters}m) for tenant: ${tenantId}`);
    return record;
  }

  async listGeofences(tenantId: string): Promise<GeofenceRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        name: string;
        center_lat: number | string;
        center_lng: number | string;
        radius_meters: number | string;
        alert_on_exit: boolean;
        alert_on_enter: boolean;
        created_at: Date;
      }>(
        `SELECT id, tenant_id, name, center_lat, center_lng, radius_meters, alert_on_exit, alert_on_enter, created_at
         FROM tel_geofences WHERE tenant_id = $1 ORDER BY created_at ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        name: r.name,
        centerLat: Number(r.center_lat),
        centerLng: Number(r.center_lng),
        radiusMeters: Number(r.radius_meters),
        alertOnExit: r.alert_on_exit,
        alertOnEnter: r.alert_on_enter,
        createdAt: new Date(r.created_at),
      }));
    }
    return Array.from(this.geofences.values()).filter((g) => g.tenantId === tenantId);
  }

  // ==========================================================================
  // Alerts & Incident Management
  // ==========================================================================

  private async createAlert(
    tenantId: string,
    vehicleId: string,
    alertType: any,
    severity: any,
    details: string,
    latitude: number,
    longitude: number,
  ): Promise<TelemetryAlert> {
    const id = `alt_${crypto.randomBytes(8).toString('hex')}`;
    const alert: TelemetryAlert = {
      id,
      tenantId,
      vehicleId,
      alertType,
      severity,
      details,
      latitude,
      longitude,
      acknowledged: false,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tel_alerts (id, tenant_id, vehicle_id, alert_type, severity, details, latitude, longitude, acknowledged, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            id,
            tenantId,
            vehicleId,
            alertType,
            severity,
            details,
            latitude,
            longitude,
            alert.acknowledged,
            alert.createdAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[TelematicsService] DB insert tel_alerts failed: ${(err as Error).message}`);
      }
    }

    this.alerts.set(id, alert);
    this.logger.warn(`[TelematicsService] TELEMATICS ALERT [${severity}] ${alertType}: ${details}`);
    return alert;
  }

  async listAlerts(tenantId: string, unacknowledgedOnly = false): Promise<TelemetryAlert[]> {
    if (this.dbService?.getPool?.()) {
      let query = `SELECT id, tenant_id, vehicle_id, alert_type, severity, details, latitude, longitude, acknowledged, created_at
                   FROM tel_alerts WHERE tenant_id = $1`;
      const params: any[] = [tenantId];
      if (unacknowledgedOnly) {
        query += ` AND acknowledged = FALSE`;
      }
      query += ` ORDER BY created_at DESC`;
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        vehicle_id: string;
        alert_type: any;
        severity: any;
        details: string;
        latitude: number | string;
        longitude: number | string;
        acknowledged: boolean;
        created_at: Date;
      }>(query, params, tenantId);
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        vehicleId: r.vehicle_id,
        alertType: r.alert_type,
        severity: r.severity,
        details: r.details,
        latitude: Number(r.latitude),
        longitude: Number(r.longitude),
        acknowledged: r.acknowledged,
        createdAt: new Date(r.created_at),
      }));
    }

    return Array.from(this.alerts.values()).filter(
      (a) => a.tenantId === tenantId && (!unacknowledgedOnly || !a.acknowledged),
    );
  }

  async acknowledgeAlert(tenantId: string, alertId: string): Promise<TelemetryAlert> {
    if (this.dbService?.getPool?.()) {
      const check = await this.dbService.query<{ id: string }>(
        `SELECT id FROM tel_alerts WHERE id = $1 AND tenant_id = $2`,
        [alertId, tenantId],
        tenantId,
      );
      if (check.rows.length === 0) {
        throw new NotFoundException(`Alert '${alertId}' not found for tenant '${tenantId}'`);
      }
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        vehicle_id: string;
        alert_type: any;
        severity: any;
        details: string;
        latitude: number | string;
        longitude: number | string;
        acknowledged: boolean;
        created_at: Date;
      }>(
        `UPDATE tel_alerts SET acknowledged = TRUE WHERE id = $1 AND tenant_id = $2
         RETURNING id, tenant_id, vehicle_id, alert_type, severity, details, latitude, longitude, acknowledged, created_at`,
        [alertId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Alert '${alertId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      const alert: TelemetryAlert = {
        id: r.id,
        tenantId: r.tenant_id,
        vehicleId: r.vehicle_id,
        alertType: r.alert_type,
        severity: r.severity,
        details: r.details,
        latitude: Number(r.latitude),
        longitude: Number(r.longitude),
        acknowledged: r.acknowledged,
        createdAt: new Date(r.created_at),
      };
      this.alerts.set(alertId, alert);
      return alert;
    }

    const alert = this.alerts.get(alertId);
    if (!alert || alert.tenantId !== tenantId) {
      throw new NotFoundException(`Alert '${alertId}' not found for tenant '${tenantId}'`);
    }

    alert.acknowledged = true;
    this.alerts.set(alertId, alert);
    return alert;
  }

  // ==========================================================================
  // Live State Lookups
  // ==========================================================================

  async getLiveVehicleState(tenantId: string, vehicleId: string): Promise<VehicleLiveState> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        vehicle_id: string;
        driver_id: string | null;
        latitude: number | string;
        longitude: number | string;
        speed_kmh: number | string;
        heading_degrees: number | string;
        altitude_meters: number | string | null;
        odometer_km: number | string | null;
        fuel_percent: number | string | null;
        engine_status: any;
        recorded_at: Date;
      }>(
        `SELECT id, tenant_id, vehicle_id, driver_id, latitude, longitude, speed_kmh,
                heading_degrees, altitude_meters, odometer_km, fuel_percent, engine_status, recorded_at
         FROM tel_pings
         WHERE tenant_id = $1 AND vehicle_id = $2
         ORDER BY recorded_at DESC LIMIT 1`,
        [tenantId, vehicleId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Live state for vehicle '${vehicleId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      const lastPing: TelemetryPing = {
        id: r.id,
        tenantId: r.tenant_id,
        vehicleId: r.vehicle_id,
        driverId: r.driver_id || null,
        latitude: Number(r.latitude),
        longitude: Number(r.longitude),
        speedKmh: Number(r.speed_kmh),
        headingDegrees: Number(r.heading_degrees),
        altitudeMeters: r.altitude_meters !== null ? Number(r.altitude_meters) : null,
        odometerKm: r.odometer_km !== null ? Number(r.odometer_km) : null,
        fuelPercent: r.fuel_percent !== null ? Number(r.fuel_percent) : null,
        engineStatus: r.engine_status,
        recordedAt: new Date(r.recorded_at),
      };
      const inMem = this.liveVehicles.get(vehicleId);
      return {
        vehicleId,
        tenantId,
        lastPing,
        totalPings: inMem?.totalPings ?? 1,
        geofencePresence: inMem?.geofencePresence ?? {},
      };
    }

    const state = this.liveVehicles.get(vehicleId);
    if (!state || state.tenantId !== tenantId) {
      throw new NotFoundException(`Live state for vehicle '${vehicleId}' not found for tenant '${tenantId}'`);
    }
    return state;
  }

  async listLiveVehicles(tenantId: string): Promise<VehicleLiveState[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        vehicle_id: string;
        driver_id: string | null;
        latitude: number | string;
        longitude: number | string;
        speed_kmh: number | string;
        heading_degrees: number | string;
        altitude_meters: number | string | null;
        odometer_km: number | string | null;
        fuel_percent: number | string | null;
        engine_status: any;
        recorded_at: Date;
      }>(
        `SELECT DISTINCT ON (vehicle_id) id, tenant_id, vehicle_id, driver_id, latitude, longitude,
                speed_kmh, heading_degrees, altitude_meters, odometer_km, fuel_percent,
                engine_status, recorded_at
         FROM tel_pings
         WHERE tenant_id = $1
         ORDER BY vehicle_id, recorded_at DESC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => {
        const lastPing: TelemetryPing = {
          id: r.id,
          tenantId: r.tenant_id,
          vehicleId: r.vehicle_id,
          driverId: r.driver_id || null,
          latitude: Number(r.latitude),
          longitude: Number(r.longitude),
          speedKmh: Number(r.speed_kmh),
          headingDegrees: Number(r.heading_degrees),
          altitudeMeters: r.altitude_meters !== null ? Number(r.altitude_meters) : null,
          odometerKm: r.odometer_km !== null ? Number(r.odometer_km) : null,
          fuelPercent: r.fuel_percent !== null ? Number(r.fuel_percent) : null,
          engineStatus: r.engine_status,
          recordedAt: new Date(r.recorded_at),
        };
        const inMem = this.liveVehicles.get(r.vehicle_id);
        return {
          vehicleId: r.vehicle_id,
          tenantId,
          lastPing,
          totalPings: inMem?.totalPings ?? 1,
          geofencePresence: inMem?.geofencePresence ?? {},
        };
      });
    }

    return Array.from(this.liveVehicles.values()).filter((v) => v.tenantId === tenantId);
  }
}
