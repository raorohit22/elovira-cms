/**
 * @fileoverview Enterprise Geofencing & Spatial Boundary Service (Fleetbase Production Standard)
 * @module modules/geofencing/geofencing.service
 * @description
 * Complete enterprise geofencing engine matching Fleetbase architecture:
 * - Dynamic polygon & circle zone definitions with automatic MBR bounding box indexing
 * - Multi-tenant subject presence state machine (driver, vehicle, asset, staff, patient, visitor)
 * - Real-time crossing detection (ENTERED, EXITED), dwell duration calculation, and DWELLED threshold alerts
 * - Speed limit violations and restricted zone role-based access security enforcement
 * - Real-time inventory of inside subjects and aggregated dwell time reports
 *
 * @enterprise-standard Fleetbase GeofenceIntersectionService Standard
 */

import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import { GeofencingRepository } from './repositories/geofencing.repository';
import { SpatialIntersectionService } from './services/spatial-intersection.service';
import {
  GeofenceZone,
  SubjectGeofenceState,
  GeofenceEventLog,
  CrossingEvent,
  LocationPingResult,
  GeofenceInventoryItem,
  DwellReportItem,
  ViolationsSummary,
} from './geofencing.types';
import { CreateZoneDto } from './dtos/create-zone.dto';
import { UpdateZoneDto } from './dtos/update-zone.dto';
import { LocationPingDto } from './dtos/location-ping.dto';
import { GeofenceEventQueryDto } from './dtos/geofence-query.dto';

@Injectable()
export class GeofencingService {
  private readonly logger = new Logger(GeofencingService.name);

  constructor(
    private readonly repository: GeofencingRepository,
    private readonly spatialService: SpatialIntersectionService,
  ) {}

  // ==========================================================================
  // Zone Management
  // ==========================================================================

  async createZone(tenantId: string, dto: CreateZoneDto): Promise<GeofenceZone> {
    if (dto.fenceType === 'POLYGON') {
      if (!dto.geometry || dto.geometry.length < 3) {
        throw new BadRequestException('Polygonal geofences require at least 3 vertices');
      }
    } else if (dto.fenceType === 'CIRCLE') {
      if (dto.centerLatitude === undefined || dto.centerLongitude === undefined || !dto.radiusMeters) {
        throw new BadRequestException('Circular geofences require center coordinates and radius in meters');
      }
    }

    const id = `zone_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const now = new Date().toISOString();

    const boundingBox = this.spatialService.computeBoundingBox(
      dto.fenceType,
      dto.geometry || [],
      dto.centerLatitude,
      dto.centerLongitude,
      dto.radiusMeters,
    );

    const zone: GeofenceZone = {
      id,
      tenantId,
      name: dto.name,
      code: dto.code,
      description: dto.description,
      fenceType: dto.fenceType,
      geometry: dto.geometry || [],
      centerLatitude: dto.centerLatitude,
      centerLongitude: dto.centerLongitude,
      radiusMeters: dto.radiusMeters,
      boundingBox,
      color: dto.color || '#3B82F6',
      strokeColor: dto.strokeColor || '#1D4ED8',
      speedLimitKmh: dto.speedLimitKmh,
      dwellThresholdMinutes: dto.dwellThresholdMinutes,
      triggerOnEntry: dto.triggerOnEntry ?? true,
      triggerOnExit: dto.triggerOnExit ?? true,
      isRestricted: dto.isRestricted ?? false,
      allowedRoles: dto.allowedRoles || [],
      status: 'ACTIVE',
      metadata: dto.metadata || {},
      createdAt: now,
      updatedAt: now,
    };

    return this.repository.saveZone(zone);
  }

  async updateZone(tenantId: string, zoneId: string, dto: UpdateZoneDto): Promise<GeofenceZone> {
    const existing = await this.repository.findZoneById(tenantId, zoneId);
    if (!existing) {
      throw new NotFoundException(`Geofence zone ${zoneId} not found`);
    }

    const now = new Date().toISOString();
    const updatedGeometry = dto.geometry || existing.geometry;
    const updatedCenterLat = dto.centerLatitude ?? existing.centerLatitude;
    const updatedCenterLng = dto.centerLongitude ?? existing.centerLongitude;
    const updatedRadius = dto.radiusMeters ?? existing.radiusMeters;

    const boundingBox = this.spatialService.computeBoundingBox(
      existing.fenceType,
      updatedGeometry,
      updatedCenterLat,
      updatedCenterLng,
      updatedRadius,
    );

    const updated: GeofenceZone = {
      ...existing,
      name: dto.name ?? existing.name,
      description: dto.description ?? existing.description,
      geometry: updatedGeometry,
      centerLatitude: updatedCenterLat,
      centerLongitude: updatedCenterLng,
      radiusMeters: updatedRadius,
      boundingBox,
      color: dto.color ?? existing.color,
      strokeColor: dto.strokeColor ?? existing.strokeColor,
      speedLimitKmh: dto.speedLimitKmh ?? existing.speedLimitKmh,
      dwellThresholdMinutes: dto.dwellThresholdMinutes ?? existing.dwellThresholdMinutes,
      triggerOnEntry: dto.triggerOnEntry ?? existing.triggerOnEntry,
      triggerOnExit: dto.triggerOnExit ?? existing.triggerOnExit,
      isRestricted: dto.isRestricted ?? existing.isRestricted,
      allowedRoles: dto.allowedRoles ?? existing.allowedRoles,
      status: dto.status ?? existing.status,
      metadata: dto.metadata ? { ...existing.metadata, ...dto.metadata } : existing.metadata,
      updatedAt: now,
    };

    return this.repository.saveZone(updated);
  }

  async getZones(tenantId: string): Promise<GeofenceZone[]> {
    return this.repository.findZonesByTenant(tenantId);
  }

  async getActiveZones(tenantId: string): Promise<GeofenceZone[]> {
    return this.repository.findActiveZonesByTenant(tenantId);
  }

  async getZoneById(tenantId: string, zoneId: string): Promise<GeofenceZone> {
    const zone = await this.repository.findZoneById(tenantId, zoneId);
    if (!zone) {
      throw new NotFoundException(`Geofence zone ${zoneId} not found`);
    }
    return zone;
  }

  async deleteZone(tenantId: string, zoneId: string): Promise<{ deleted: boolean }> {
    const deleted = await this.repository.deleteZone(tenantId, zoneId);
    if (!deleted) {
      throw new NotFoundException(`Geofence zone ${zoneId} not found`);
    }
    return { deleted: true };
  }

  // ==========================================================================
  // Location Ping Ingestion & Crossing Engine
  // ==========================================================================

  async processLocationPing(tenantId: string, dto: LocationPingDto): Promise<LocationPingResult> {
    const now = new Date();
    const nowIso = now.toISOString();
    const pingId = `png_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

    const activeZones = await this.repository.findActiveZonesByTenant(tenantId);
    const insideZones: GeofenceZone[] = [];

    // Pass 1 & 2 Spatial Containment Check across all active zones
    for (const zone of activeZones) {
      if (this.spatialService.isPointInsideZone(dto.latitude, dto.longitude, zone)) {
        insideZones.push(zone);
      }
    }

    const insideZoneIds = new Set(insideZones.map((z) => z.id));
    const previousStates = await this.repository.findSubjectStates(tenantId, dto.subjectType, dto.subjectId);

    const crossings: CrossingEvent[] = [];
    const events: GeofenceEventLog[] = [];
    const violations: GeofenceEventLog[] = [];

    // 1. Detect Entries
    for (const zone of insideZones) {
      const state = previousStates.get(zone.id);

      if (!state || !state.isInside) {
        // Newly entered zone
        crossings.push({ type: 'ENTERED', zone });

        const newState: SubjectGeofenceState = {
          id: state?.id || `st_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          tenantId,
          subjectType: dto.subjectType,
          subjectId: dto.subjectId,
          subjectName: dto.subjectName,
          geofenceId: zone.id,
          isInside: true,
          enteredAt: nowIso,
          dwellDurationMinutes: 0,
          lastPingLatitude: dto.latitude,
          lastPingLongitude: dto.longitude,
          createdAt: state?.createdAt || nowIso,
          updatedAt: nowIso,
        };
        await this.repository.saveSubjectState(newState);

        if (zone.triggerOnEntry) {
          const entryLog: GeofenceEventLog = {
            id: `evt_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
            tenantId,
            eventType: 'ENTERED',
            subjectType: dto.subjectType,
            subjectId: dto.subjectId,
            subjectName: dto.subjectName,
            subjectRole: dto.subjectRole,
            geofenceId: zone.id,
            geofenceName: zone.name,
            latitude: dto.latitude,
            longitude: dto.longitude,
            speedKmh: dto.speedKmh,
            occurredAt: nowIso,
          };
          await this.repository.saveEventLog(entryLog);
          events.push(entryLog);
        }

        // Restricted role verification
        if (zone.isRestricted) {
          const isAllowed = dto.subjectRole && zone.allowedRoles.includes(dto.subjectRole);
          if (!isAllowed) {
            const breachLog: GeofenceEventLog = {
              id: `vlt_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
              tenantId,
              eventType: 'SECURITY_BREACH',
              subjectType: dto.subjectType,
              subjectId: dto.subjectId,
              subjectName: dto.subjectName,
              subjectRole: dto.subjectRole,
              geofenceId: zone.id,
              geofenceName: zone.name,
              latitude: dto.latitude,
              longitude: dto.longitude,
              speedKmh: dto.speedKmh,
              metadata: { remarks: `Unauthorized entry into restricted zone ${zone.name}` },
              occurredAt: nowIso,
            };
            await this.repository.saveEventLog(breachLog);
            events.push(breachLog);
            violations.push(breachLog);
            this.logger.error(
              `[SECURITY BREACH] ${dto.subjectType} ${dto.subjectName || dto.subjectId} entered restricted zone ${zone.name}!`,
            );
          }
        }
      } else {
        // Still inside: update state & check dwell duration
        const enteredTime = state.enteredAt ? new Date(state.enteredAt).getTime() : now.getTime();
        const currentDwellMinutes = Math.max(0, Math.round(((now.getTime() - enteredTime) / 60000) * 10) / 10);

        const updatedState: SubjectGeofenceState = {
          ...state,
          dwellDurationMinutes: currentDwellMinutes,
          lastPingLatitude: dto.latitude,
          lastPingLongitude: dto.longitude,
          updatedAt: nowIso,
        };
        await this.repository.saveSubjectState(updatedState);

        // Check if exceeded dwell threshold
        if (zone.dwellThresholdMinutes && currentDwellMinutes >= zone.dwellThresholdMinutes) {
          const dwellLog: GeofenceEventLog = {
            id: `dwl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
            tenantId,
            eventType: 'DWELLED',
            subjectType: dto.subjectType,
            subjectId: dto.subjectId,
            subjectName: dto.subjectName,
            subjectRole: dto.subjectRole,
            geofenceId: zone.id,
            geofenceName: zone.name,
            latitude: dto.latitude,
            longitude: dto.longitude,
            dwellDurationMinutes: currentDwellMinutes,
            metadata: { thresholdMinutes: zone.dwellThresholdMinutes },
            occurredAt: nowIso,
          };
          await this.repository.saveEventLog(dwellLog);
          events.push(dwellLog);
          violations.push(dwellLog);
        }
      }

      // Speed limit enforcement
      if (zone.speedLimitKmh && dto.speedKmh && dto.speedKmh > zone.speedLimitKmh) {
        const speedLog: GeofenceEventLog = {
          id: `spd_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
          tenantId,
          eventType: 'SPEED_VIOLATION',
          subjectType: dto.subjectType,
          subjectId: dto.subjectId,
          subjectName: dto.subjectName,
          subjectRole: dto.subjectRole,
          geofenceId: zone.id,
          geofenceName: zone.name,
          latitude: dto.latitude,
          longitude: dto.longitude,
          speedKmh: dto.speedKmh,
          metadata: { speedLimitKmh: zone.speedLimitKmh },
          occurredAt: nowIso,
        };
        await this.repository.saveEventLog(speedLog);
        events.push(speedLog);
        violations.push(speedLog);
      }
    }

    // 2. Detect Exits
    for (const [zoneId, state] of previousStates.entries()) {
      if (state.isInside && !insideZoneIds.has(zoneId)) {
        const zone = activeZones.find((z) => z.id === zoneId) || (await this.repository.findZoneById(tenantId, zoneId));
        if (!zone) continue;

        const enteredTime = state.enteredAt ? new Date(state.enteredAt).getTime() : now.getTime();
        const dwellDurationMinutes = Math.max(0, Math.round(((now.getTime() - enteredTime) / 60000) * 10) / 10);

        crossings.push({ type: 'EXITED', zone, dwellDurationMinutes });

        const exitedState: SubjectGeofenceState = {
          ...state,
          isInside: false,
          exitedAt: nowIso,
          dwellDurationMinutes,
          lastPingLatitude: dto.latitude,
          lastPingLongitude: dto.longitude,
          updatedAt: nowIso,
        };
        await this.repository.saveSubjectState(exitedState);

        if (zone.triggerOnExit) {
          const exitLog: GeofenceEventLog = {
            id: `evt_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
            tenantId,
            eventType: 'EXITED',
            subjectType: dto.subjectType,
            subjectId: dto.subjectId,
            subjectName: dto.subjectName,
            subjectRole: dto.subjectRole,
            geofenceId: zone.id,
            geofenceName: zone.name,
            latitude: dto.latitude,
            longitude: dto.longitude,
            speedKmh: dto.speedKmh,
            dwellDurationMinutes,
            occurredAt: nowIso,
          };
          await this.repository.saveEventLog(exitLog);
          events.push(exitLog);
        }
      }
    }

    return {
      pingId,
      subjectId: dto.subjectId,
      subjectType: dto.subjectType,
      insideZones,
      crossings,
      events,
      violations,
    };
  }

  // ==========================================================================
  // Real-Time Inventory & Reports (Fleetbase Standard)
  // ==========================================================================

  async getInventory(tenantId: string): Promise<GeofenceInventoryItem[]> {
    const insideStates = await this.repository.findInsideStatesByTenant(tenantId);
    const zones = await this.repository.findZonesByTenant(tenantId);
    const zoneMap = new Map(zones.map((z) => [z.id, z]));
    const now = Date.now();

    const items: GeofenceInventoryItem[] = [];
    for (const st of insideStates) {
      const zone = zoneMap.get(st.geofenceId);
      const enteredTime = st.enteredAt ? new Date(st.enteredAt).getTime() : now;
      const minutesInside = Math.max(0, Math.round(((now - enteredTime) / 60000) * 10) / 10);

      items.push({
        subjectType: st.subjectType,
        subjectId: st.subjectId,
        subjectName: st.subjectName,
        geofenceId: st.geofenceId,
        geofenceName: zone?.name || 'Unknown Zone',
        geofenceType: zone?.fenceType || 'POLYGON',
        enteredAt: st.enteredAt || new Date().toISOString(),
        minutesInside,
        lastPingLatitude: st.lastPingLatitude,
        lastPingLongitude: st.lastPingLongitude,
      });
    }

    items.sort((a, b) => b.minutesInside - a.minutesInside);
    return items;
  }

  async getEvents(
    tenantId: string,
    query: GeofenceEventQueryDto,
  ): Promise<{ events: GeofenceEventLog[]; total: number }> {
    return this.repository.findEventsByTenant(tenantId, query);
  }

  async getDwellReport(tenantId: string, from?: string, to?: string): Promise<DwellReportItem[]> {
    return this.repository.getDwellReportData(tenantId, from, to);
  }

  async getViolationsSummary(tenantId: string): Promise<ViolationsSummary> {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const { events: allEvents } = await this.repository.findEventsByTenant(tenantId, { limit: 1000 });
    const violations = allEvents.filter(
      (e) => e.eventType === 'SECURITY_BREACH' || e.eventType === 'SPEED_VIOLATION' || e.eventType === 'DWELLED',
    );

    const violationsToday = violations.filter((e) => new Date(e.occurredAt).getTime() >= todayStart.getTime()).length;

    const dwellEvents = allEvents.filter(
      (e) => (e.eventType === 'DWELLED' || e.eventType === 'EXITED') && e.dwellDurationMinutes,
    );
    dwellEvents.sort((a, b) => (b.dwellDurationMinutes || 0) - (a.dwellDurationMinutes || 0));

    const topDwells = dwellEvents.slice(0, 8).map((e) => ({
      subjectId: e.subjectId,
      subjectName: e.subjectName,
      zoneName: e.geofenceName,
      durationMinutes: e.dwellDurationMinutes || 0,
      occurredAt: e.occurredAt,
    }));

    const zoneCounts = new Map<string, number>();
    for (const v of violations) {
      zoneCounts.set(v.geofenceName, (zoneCounts.get(v.geofenceName) || 0) + 1);
    }

    return {
      violationsToday,
      violationsPeriod: violations.length,
      topDwells,
      byZone: {
        labels: Array.from(zoneCounts.keys()),
        data: Array.from(zoneCounts.values()),
      },
    };
  }

  async getSubjectHistory(tenantId: string, subjectId: string): Promise<GeofenceEventLog[]> {
    const { events } = await this.repository.findEventsByTenant(tenantId, { subjectId, limit: 100 });
    return events;
  }
}
