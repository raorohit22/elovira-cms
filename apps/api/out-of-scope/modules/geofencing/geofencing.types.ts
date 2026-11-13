/**
 * @fileoverview Domain Types for Enterprise Geofencing & Spatial Boundaries (Fleetbase Standard)
 * @module modules/geofencing/geofencing.types
 * @description
 * Complete spatial boundary and geofencing type system inspired by Fleetbase:
 * - Polygonal and circular geofence definitions with bounding-box MBR optimization
 * - Subject presence and state tracking (driver, vehicle, asset, staff, patient, visitor)
 * - Real-time boundary crossing detection (ENTERED, EXITED) and dwell threshold tracking (DWELLED)
 * - Violation and security breach audit logs
 * - Dwell analytics, real-time inventory snapshots, and historical movement telemetry
 *
 * @enterprise-standard Fleetbase Spatial Engine & PostGIS Boundary Standard
 */

export type GeofenceType = 'POLYGON' | 'CIRCLE';

export type GeofenceStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export type SubjectType = 'DRIVER' | 'VEHICLE' | 'ASSET' | 'STAFF' | 'PATIENT' | 'VISITOR';

export type GeofenceEventType =
  | 'ENTERED'
  | 'EXITED'
  | 'DWELLED'
  | 'SPEED_VIOLATION'
  | 'SECURITY_BREACH';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface GeofenceZone {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  description?: string;
  fenceType: GeofenceType;
  geometry: GeoPoint[];
  centerLatitude?: number;
  centerLongitude?: number;
  radiusMeters?: number;
  boundingBox?: BoundingBox;
  color?: string;
  strokeColor?: string;
  speedLimitKmh?: number;
  dwellThresholdMinutes?: number;
  triggerOnEntry: boolean;
  triggerOnExit: boolean;
  isRestricted: boolean;
  allowedRoles: string[];
  status: GeofenceStatus;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectGeofenceState {
  id: string;
  tenantId: string;
  subjectType: SubjectType;
  subjectId: string;
  subjectName?: string;
  geofenceId: string;
  isInside: boolean;
  enteredAt?: string;
  exitedAt?: string;
  dwellDurationMinutes?: number;
  lastPingLatitude?: number;
  lastPingLongitude?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GeofenceEventLog {
  id: string;
  tenantId: string;
  eventType: GeofenceEventType;
  subjectType: SubjectType;
  subjectId: string;
  subjectName?: string;
  subjectRole?: string;
  geofenceId: string;
  geofenceName: string;
  latitude: number;
  longitude: number;
  speedKmh?: number;
  dwellDurationMinutes?: number;
  metadata?: Record<string, unknown>;
  occurredAt: string;
}

export interface CrossingEvent {
  type: 'ENTERED' | 'EXITED';
  zone: GeofenceZone;
  dwellDurationMinutes?: number;
}

export interface LocationPingResult {
  pingId: string;
  subjectId: string;
  subjectType: SubjectType;
  insideZones: GeofenceZone[];
  crossings: CrossingEvent[];
  events: GeofenceEventLog[];
  violations: GeofenceEventLog[];
}

export interface GeofenceInventoryItem {
  subjectType: SubjectType;
  subjectId: string;
  subjectName?: string;
  geofenceId: string;
  geofenceName: string;
  geofenceType: GeofenceType;
  enteredAt: string;
  minutesInside: number;
  lastPingLatitude?: number;
  lastPingLongitude?: number;
}

export interface DwellReportItem {
  geofenceId: string;
  geofenceName: string;
  visitCount: number;
  avgDwellMinutes: number;
  minDwellMinutes: number;
  maxDwellMinutes: number;
  totalDwellMinutes: number;
}

export interface ViolationsSummary {
  violationsToday: number;
  violationsPeriod: number;
  topDwells: Array<{
    subjectId: string;
    subjectName?: string;
    zoneName: string;
    durationMinutes: number;
    occurredAt: string;
  }>;
  byZone: {
    labels: string[];
    data: number[];
  };
}
