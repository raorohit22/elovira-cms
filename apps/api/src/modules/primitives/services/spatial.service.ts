/**
 * @fileoverview Spatial & Geospatial Primitives Engine
 * @module modules/primitives/services/spatial.service
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import {
  CreateGeofenceZoneDto,
  GeofenceCheckInDto,
} from '../dto/spatial.dto';
import {
  SpatialGeofenceRepository,
  GeoZoneRecord,
  GeoEventRecord,
} from '../spatial-geofence.repository';

export interface DistanceResult {
  distanceKm: number;
  distanceMiles: number;
  bearingDegrees: number;
}

export interface GeofenceEvaluationResult {
  geofenceName: string;
  isInside: boolean;
  latitude: number;
  longitude: number;
  vertexCount: number;
}

export interface GeofenceCheckInResult {
  zoneId: string;
  zoneCode: string;
  zoneName: string;
  fenceType: 'CIRCLE' | 'POLYGON';
  isInside: boolean;
  distanceMeters: number;
  eventType: 'CHECK_IN_INSIDE' | 'CHECK_IN_OUTSIDE';
  eventId: string;
}

@Injectable()
export class SpatialService {
  private readonly logger = new Logger(SpatialService.name);

  constructor(@Optional() private readonly geofenceRepo?: SpatialGeofenceRepository) {}

  /**
   * Calculates spherical distance and initial compass bearing between two points.
   */
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): DistanceResult {
    const earthRadiusKm = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const lat1Rad = (lat1 * Math.PI) / 180;
    const lat2Rad = (lat2 * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = earthRadiusKm * c;
    const distanceMiles = distanceKm * 0.621371;

    const y = Math.sin(dLon) * Math.cos(lat2Rad);
    const x =
      Math.cos(lat1Rad) * Math.sin(lat2Rad) -
      Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
    const bearingDegrees = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;

    return {
      distanceKm: Math.round(distanceKm * 100) / 100,
      distanceMiles: Math.round(distanceMiles * 100) / 100,
      bearingDegrees: Math.round(bearingDegrees * 10) / 10,
    };
  }

  /**
   * Evaluates if a coordinate point is strictly inside a closed polygonal geofence
   * using the Ray-Casting algorithm.
   */
  isPointInPolygon(point: { lat: number; lon: number }, polygon: { lat: number; lon: number }[]): boolean {
    if (polygon.length < 3) return false;
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].lon;
      const yi = polygon[i].lat;
      const xj = polygon[j].lon;
      const yj = polygon[j].lat;
      const intersect =
        yi > point.lat !== yj > point.lat &&
        point.lon < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /**
   * Evaluates polygon geofence boundary containment synchronously.
   */
  evaluateGeofence(
    name: string,
    lat: number,
    lon: number,
    polygon: { lat: number; lon: number }[],
  ): GeofenceEvaluationResult {
    const isInside = this.isPointInPolygon({ lat, lon }, polygon);
    this.logger.log(`[SpatialService] Evaluated point (${lat}, ${lon}) against '${name}': isInside=${isInside}`);
    return { geofenceName: name, isInside, latitude: lat, longitude: lon, vertexCount: polygon.length };
  }

  async createZone(tenantId: string, dto: CreateGeofenceZoneDto): Promise<GeoZoneRecord> {
    if (!this.geofenceRepo) {
      throw new Error('SpatialGeofenceRepository not configured');
    }
    return this.geofenceRepo.createZone(tenantId, dto);
  }

  async listZones(tenantId: string): Promise<GeoZoneRecord[]> {
    return this.geofenceRepo ? this.geofenceRepo.listZones(tenantId) : [];
  }

  async deleteZone(tenantId: string, zoneId: string): Promise<{ success: boolean }> {
    if (!this.geofenceRepo) return { success: false };
    const deleted = await this.geofenceRepo.deleteZone(tenantId, zoneId);
    if (!deleted) throw new NotFoundException(`Geofence zone '${zoneId}' not found`);
    return { success: true };
  }

  async checkInZone(
    tenantId: string,
    zoneId: string,
    dto: GeofenceCheckInDto,
    actorId: string,
    actorRole?: string,
  ): Promise<GeofenceCheckInResult> {
    if (!this.geofenceRepo) {
      throw new NotFoundException(`Geofence repository unavailable`);
    }
    const zone = await this.geofenceRepo.findZoneById(tenantId, zoneId);
    if (!zone) {
      throw new NotFoundException(`Geofence zone '${zoneId}' not found`);
    }

    let distanceMeters = 0;
    let isInside = false;

    if (zone.fence_type === 'POLYGON' && Array.isArray(zone.geometry) && zone.geometry.length >= 3) {
      isInside = this.isPointInPolygon({ lat: dto.latitude, lon: dto.longitude }, zone.geometry);
    } else if (zone.center_latitude !== null && zone.center_longitude !== null) {
      const dist = this.calculateDistance(
        Number(zone.center_latitude),
        Number(zone.center_longitude),
        dto.latitude,
        dto.longitude,
      );
      distanceMeters = Math.round(dist.distanceKm * 1000);
      isInside = distanceMeters <= Number(zone.radius_meters || 250);
    }

    const eventType = isInside ? 'CHECK_IN_INSIDE' : 'CHECK_IN_OUTSIDE';
    const eventId = await this.geofenceRepo.recordCheckInEvent(tenantId, {
      zoneId: zone.id,
      zoneName: zone.name,
      subjectType: dto.subjectType || 'STAFF',
      subjectId: dto.subjectId || actorId,
      subjectName: dto.subjectName,
      subjectRole: actorRole,
      eventType,
      isInside,
      latitude: dto.latitude,
      longitude: dto.longitude,
      distanceMeters,
    });

    return {
      zoneId: zone.id,
      zoneCode: zone.code,
      zoneName: zone.name,
      fenceType: zone.fence_type,
      isInside,
      distanceMeters,
      eventType,
      eventId,
    };
  }

  async listEvents(tenantId: string, zoneId?: string): Promise<GeoEventRecord[]> {
    return this.geofenceRepo ? this.geofenceRepo.listEvents(tenantId, zoneId) : [];
  }
}
