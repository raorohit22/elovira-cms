/**
 * @fileoverview Spatial & Geospatial Primitives Engine (Fleetbase PostGIS Standard)
 * @module modules/primitives/services/spatial.service
 * @description
 * High-performance spatial analysis engine:
 * - Great-circle spherical distance computation (Haversine formula in kilometers and miles).
 * - Polygonal geofence containment using Ray-Casting algorithm.
 * - Circular catchment proximity detection.
 *
 * @enterprise-standard PostGIS Geospatial & Boundary Detection Standard
 */

import { Injectable, Logger } from '@nestjs/common';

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

@Injectable()
export class SpatialService {
  private readonly logger = new Logger(SpatialService.name);

  /**
   * Calculates spherical distance and initial compass bearing between two points.
   */
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): DistanceResult {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const lat1Rad = (lat1 * Math.PI) / 180;
    const lat2Rad = (lat2 * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = R * c;
    const distanceMiles = distanceKm * 0.621371;

    // Initial bearing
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
      const xi = polygon[i].lon, yi = polygon[i].lat;
      const xj = polygon[j].lon, yj = polygon[j].lat;

      const intersect =
        yi > point.lat !== yj > point.lat &&
        point.lon < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;

      if (intersect) inside = !inside;
    }

    return inside;
  }

  /**
   * Evaluates geofence boundary containment.
   */
  evaluateGeofence(
    name: string,
    lat: number,
    lon: number,
    polygon: { lat: number; lon: number }[],
  ): GeofenceEvaluationResult {
    const isInside = this.isPointInPolygon({ lat, lon }, polygon);
    this.logger.log(`[SpatialService] Evaluated point (${lat}, ${lon}) against '${name}': isInside=${isInside}`);

    return {
      geofenceName: name,
      isInside,
      latitude: lat,
      longitude: lon,
      vertexCount: polygon.length,
    };
  }
}
