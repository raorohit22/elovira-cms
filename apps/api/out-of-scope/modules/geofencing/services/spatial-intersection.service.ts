/**
 * @fileoverview Spatial Boundary & Containment Engine (Fleetbase Production Standard)
 * @module modules/geofencing/services/spatial-intersection.service
 * @description
 * High-performance, two-pass spatial intersection and containment engine:
 * 1. Pass 1 (MBR Envelope Pre-Filter): Sub-millisecond bounding box containment check.
 * 2. Pass 2 (Precise Boundary Test): Ray-Casting algorithm for polygons, Haversine spherical distance for circles.
 *
 * @enterprise-standard Fleetbase GeofenceIntersectionService & PostGIS Geospatial Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { BoundingBox, GeoPoint, GeofenceZone } from '../geofencing.types';

@Injectable()
export class SpatialIntersectionService {
  private readonly logger = new Logger(SpatialIntersectionService.name);

  /**
   * Evaluates if a coordinate point is inside a geofence zone using a two-pass strategy.
   * Pass 1: Bounding-box minimum bounding rectangle (MBR) test.
   * Pass 2: Exact polygonal Ray-Casting or circular Haversine radius test.
   */
  isPointInsideZone(lat: number, lng: number, zone: GeofenceZone): boolean {
    // Pass 1: Bounding Box Envelope Pre-Filter
    if (zone.boundingBox && !this.isPointInBoundingBox(lat, lng, zone.boundingBox)) {
      return false;
    }

    // Pass 2: Precise Containment Test
    if (zone.fenceType === 'CIRCLE') {
      if (zone.centerLatitude === undefined || zone.centerLongitude === undefined || !zone.radiusMeters) {
        return false;
      }
      const distanceMeters = this.calculateDistanceMeters(
        lat,
        lng,
        zone.centerLatitude,
        zone.centerLongitude,
      );
      return distanceMeters <= zone.radiusMeters;
    }

    // Polygonal Ray-Casting
    return this.isPointInPolygon(lat, lng, zone.geometry);
  }

  /**
   * Fast MBR bounding box check.
   */
  isPointInBoundingBox(lat: number, lng: number, box: BoundingBox): boolean {
    return lat >= box.minLat && lat <= box.maxLat && lng >= box.minLng && lng <= box.maxLng;
  }

  /**
   * Ray-Casting algorithm for testing point containment in a general 2D polygon.
   */
  isPointInPolygon(lat: number, lng: number, polygon: GeoPoint[]): boolean {
    if (!polygon || polygon.length < 3) return false;

    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].lng;
      const yi = polygon[i].lat;
      const xj = polygon[j].lng;
      const yj = polygon[j].lat;

      const intersect =
        yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;

      if (intersect) inside = !inside;
    }

    return inside;
  }

  /**
   * Haversine great-circle distance between two coordinates in meters.
   */
  calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 100) / 100;
  }

  /**
   * Computes minimum bounding rectangle (MBR) envelope for polygon or circular zones.
   */
  computeBoundingBox(
    fenceType: 'POLYGON' | 'CIRCLE',
    geometry: GeoPoint[],
    centerLat?: number,
    centerLng?: number,
    radiusMeters?: number,
  ): BoundingBox {
    if (fenceType === 'CIRCLE' && centerLat !== undefined && centerLng !== undefined && radiusMeters) {
      // 1 degree latitude ~ 111,320 meters
      const latDelta = radiusMeters / 111320;
      const lngDelta = radiusMeters / (111320 * Math.cos((centerLat * Math.PI) / 180));
      return {
        minLat: centerLat - latDelta,
        maxLat: centerLat + latDelta,
        minLng: centerLng - lngDelta,
        maxLng: centerLng + lngDelta,
      };
    }

    if (!geometry || geometry.length === 0) {
      return { minLat: 0, maxLat: 0, minLng: 0, maxLng: 0 };
    }

    let minLat = geometry[0].lat;
    let maxLat = geometry[0].lat;
    let minLng = geometry[0].lng;
    let maxLng = geometry[0].lng;

    for (const pt of geometry) {
      if (pt.lat < minLat) minLat = pt.lat;
      if (pt.lat > maxLat) maxLat = pt.lat;
      if (pt.lng < minLng) minLng = pt.lng;
      if (pt.lng > maxLng) maxLng = pt.lng;
    }

    return { minLat, maxLat, minLng, maxLng };
  }
}
