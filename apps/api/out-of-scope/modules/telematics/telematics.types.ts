/**
 * @fileoverview Domain Types & Interfaces for Fleet Telematics & Real-Time Tracking (Wave 5.2)
 * @module modules/telematics/telematics.types
 * @description
 * Defines high-frequency GPS ping ingestion, Haversine geofence perimeter checks,
 * speed limit alerts, engine status tracking, and live fleet monitoring.
 */

export type EngineStatus = 'OFF' | 'IDLE' | 'MOVING';
export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AlertType = 'SPEED_LIMIT_EXCEEDED' | 'GEOFENCE_BREACH' | 'LOW_FUEL' | 'HARSH_BRAKING';

export interface TelemetryPing {
  id: string;
  tenantId: string;
  vehicleId: string;
  driverId?: string | null;
  latitude: number;
  longitude: number;
  speedKmh: number;
  headingDegrees: number;
  altitudeMeters?: number | null;
  odometerKm?: number | null;
  fuelPercent?: number | null;
  engineStatus: EngineStatus;
  recordedAt: Date;
}

export interface GeofenceRecord {
  id: string;
  tenantId: string;
  name: string;
  centerLat: number;
  centerLng: number;
  radiusMeters: number;
  alertOnExit: boolean;
  alertOnEnter: boolean;
  createdAt: Date;
}

export interface TelemetryAlert {
  id: string;
  tenantId: string;
  vehicleId: string;
  alertType: AlertType;
  severity: AlertSeverity;
  details: string;
  latitude: number;
  longitude: number;
  acknowledged: boolean;
  createdAt: Date;
}

export interface VehicleLiveState {
  vehicleId: string;
  tenantId: string;
  lastPing: TelemetryPing;
  totalPings: number;
  geofencePresence: Record<string, boolean>; // key: geofenceId, value: inside
}
