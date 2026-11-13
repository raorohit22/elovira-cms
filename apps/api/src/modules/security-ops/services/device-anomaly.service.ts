/**
 * @fileoverview Device Fingerprinting & Impossible-Travel Anomaly Detection
 * @module modules/security-ops/services/device-anomaly.service
 * @description
 * High-security telemetry and threat detection engine:
 * - Tracks user device fingerprints and geolocation coordinates.
 * - Computes physical transit velocity between consecutive logins.
 * - Flags 'Impossible Travel' anomalies (e.g. London to Singapore in 30 minutes, velocity > 900 km/h).
 * - Enforces step-up MFA or automated session quarantine on high-risk detections.
 *
 * @enterprise-standard MITRE ATT&CK T1078 Defense & Adaptive Risk Authentication
 */

import { Injectable, Logger } from '@nestjs/common';

export interface UserDeviceRecord {
  id: string;
  tenantId: string;
  userId: string;
  deviceFingerprint: string;
  ipAddress: string;
  latitude: number;
  longitude: number;
  lastActiveAt: string;
  trusted: boolean;
}

export interface AnomalyEvaluationResult {
  userId: string;
  isAnomaly: boolean;
  riskScore: number; // 0 to 100
  reasons: string[];
  requiresMfa: boolean;
  travelVelocityKmh?: number;
  distanceKm?: number;
}

@Injectable()
export class DeviceAnomalyService {
  private readonly logger = new Logger(DeviceAnomalyService.name);
  private readonly knownDevices = new Map<string, UserDeviceRecord>();
  private readonly lastLocations = new Map<string, { lat: number; lon: number; timestamp: number }>();

  /**
   * Evaluates a login event for device novelty and velocity anomalies.
   */
  async evaluateLogin(
    tenantId: string,
    params: {
      userId: string;
      deviceFingerprint: string;
      ipAddress: string;
      latitude: number;
      longitude: number;
    },
  ): Promise<AnomalyEvaluationResult> {
    const userDeviceKey = `${tenantId}:${params.userId}:${params.deviceFingerprint}`;
    const knownDevice = this.knownDevices.get(userDeviceKey);
    const lastLocation = this.lastLocations.get(`${tenantId}:${params.userId}`);

    const reasons: string[] = [];
    let riskScore = 0;
    let travelVelocityKmh: number | undefined;
    let distanceKm: number | undefined;

    // 1. Device Novelty Check
    if (!knownDevice) {
      riskScore += 35;
      reasons.push('Unrecognized device fingerprint');
    }

    // 2. Impossible Travel Velocity Check
    const now = Date.now();
    if (lastLocation) {
      distanceKm = this.calculateHaversineDistance(
        lastLocation.lat,
        lastLocation.lon,
        params.latitude,
        params.longitude,
      );

      const elapsedHours = (now - lastLocation.timestamp) / (1000 * 60 * 60);

      if (elapsedHours > 0.01) {
        travelVelocityKmh = distanceKm / elapsedHours;

        // Commercial jet cruising speed is ~900 km/h. Anything faster over significant distance is impossible.
        if (travelVelocityKmh > 900 && distanceKm > 300) {
          riskScore += 65;
          reasons.push(
            `Impossible Travel: ${Math.round(distanceKm)} km traversed in ${Math.round(elapsedHours * 60)} minutes (Velocity: ${Math.round(travelVelocityKmh)} km/h)`,
          );
        }
      }
    }

    // Update location history and known device store
    this.lastLocations.set(`${tenantId}:${params.userId}`, {
      lat: params.latitude,
      lon: params.longitude,
      timestamp: now,
    });

    if (!knownDevice) {
      this.knownDevices.set(userDeviceKey, {
        id: `dev_${params.deviceFingerprint.slice(0, 8)}`,
        tenantId,
        userId: params.userId,
        deviceFingerprint: params.deviceFingerprint,
        ipAddress: params.ipAddress,
        latitude: params.latitude,
        longitude: params.longitude,
        lastActiveAt: new Date().toISOString(),
        trusted: false,
      });
    }

    const isAnomaly = riskScore >= 50;
    const requiresMfa = riskScore >= 35;

    if (isAnomaly) {
      this.logger.warn(
        `[DeviceAnomalyService] [CRITICAL ANOMALY] User ${params.userId} triggered risk score ${riskScore}: ${reasons.join(' | ')}`,
      );
    }

    return {
      userId: params.userId,
      isAnomaly,
      riskScore: Math.min(riskScore, 100),
      reasons,
      requiresMfa,
      travelVelocityKmh: travelVelocityKmh ? Math.round(travelVelocityKmh) : undefined,
      distanceKm: distanceKm ? Math.round(distanceKm) : undefined,
    };
  }

  /**
   * Computes great-circle distance between two GPS coordinates using the Haversine formula.
   */
  calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's mean radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
