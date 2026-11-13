/**
 * @fileoverview Unit Tests for Enterprise GeofencingService (Fleetbase Standard)
 * @module modules/geofencing/geofencing.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { GeofencingService } from './geofencing.service';
import { SpatialIntersectionService } from './services/spatial-intersection.service';
import { GeofencingRepository } from './repositories/geofencing.repository';

describe('GeofencingService (Core Platform)', () => {
  let service: GeofencingService;
  let repository: GeofencingRepository;
  const tenantId = 'tenant_enterprise_01';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GeofencingService, SpatialIntersectionService, GeofencingRepository],
    }).compile();

    service = module.get<GeofencingService>(GeofencingService);
    repository = module.get<GeofencingRepository>(GeofencingRepository);
  });

  it('should create a polygonal geofence zone with computed MBR bounding box', async () => {
    const zone = await service.createZone(tenantId, {
      name: 'Central Port Terminal',
      code: 'ZONE_PORT_01',
      fenceType: 'POLYGON',
      geometry: [
        { lat: 10.0, lng: 20.0 },
        { lat: 10.0, lng: 20.05 },
        { lat: 10.05, lng: 20.05 },
        { lat: 10.05, lng: 20.0 },
      ],
      speedLimitKmh: 40,
      dwellThresholdMinutes: 30,
    });

    expect(zone.id).toBeDefined();
    expect(zone.boundingBox).toEqual({
      minLat: 10.0,
      maxLat: 10.05,
      minLng: 20.0,
      maxLng: 20.05,
    });
  });

  it('should create a circular geofence zone and calculate radius boundary', async () => {
    const zone = await service.createZone(tenantId, {
      name: 'Depot Fuel Station',
      code: 'ZONE_DEPOT_02',
      fenceType: 'CIRCLE',
      centerLatitude: 19.076,
      centerLongitude: 72.8777,
      radiusMeters: 500,
    });

    expect(zone.id).toBeDefined();
    expect(zone.centerLatitude).toBe(19.076);
    expect(zone.radiusMeters).toBe(500);
  });

  it('should detect ENTERED boundary crossing on first location ping inside zone', async () => {
    await service.createZone(tenantId, {
      name: 'Distribution Yard',
      code: 'ZONE_YARD_01',
      fenceType: 'CIRCLE',
      centerLatitude: 19.076,
      centerLongitude: 72.8777,
      radiusMeters: 200,
      triggerOnEntry: true,
      triggerOnExit: true,
    });

    const result = await service.processLocationPing(tenantId, {
      subjectType: 'DRIVER',
      subjectId: 'drv_test_101',
      subjectName: 'John Doe',
      latitude: 19.0761,
      longitude: 72.8778,
      speedKmh: 25,
    });

    expect(result.insideZones.length).toBe(1);
    expect(result.crossings.length).toBe(1);
    expect(result.crossings[0].type).toBe('ENTERED');
    expect(result.events.some((e) => e.eventType === 'ENTERED')).toBe(true);
  });

  it('should detect EXITED crossing and compute dwell time when subject leaves zone', async () => {
    const zone = await service.createZone(tenantId, {
      name: 'Restricted Loading Bay',
      code: 'ZONE_BAY_01',
      fenceType: 'CIRCLE',
      centerLatitude: 19.076,
      centerLongitude: 72.8777,
      radiusMeters: 100,
    });

    // 1st ping inside
    await service.processLocationPing(tenantId, {
      subjectType: 'VEHICLE',
      subjectId: 'veh_truck_501',
      latitude: 19.07601,
      longitude: 72.87771,
    });

    // 2nd ping outside zone (far away)
    const exitResult = await service.processLocationPing(tenantId, {
      subjectType: 'VEHICLE',
      subjectId: 'veh_truck_501',
      latitude: 19.09,
      longitude: 72.89,
    });

    expect(exitResult.insideZones.length).toBe(0);
    expect(exitResult.crossings.length).toBe(1);
    expect(exitResult.crossings[0].type).toBe('EXITED');
    expect(exitResult.crossings[0].zone.id).toBe(zone.id);
  });

  it('should detect speed limit violation when ping speed exceeds zone limit', async () => {
    await service.createZone(tenantId, {
      name: 'Low Speed Hospital Campus',
      code: 'ZONE_CAMPUS_SPD',
      fenceType: 'CIRCLE',
      centerLatitude: 19.076,
      centerLongitude: 72.8777,
      radiusMeters: 300,
      speedLimitKmh: 20,
    });

    const result = await service.processLocationPing(tenantId, {
      subjectType: 'VEHICLE',
      subjectId: 'veh_speeder_01',
      latitude: 19.07605,
      longitude: 72.87775,
      speedKmh: 55, // Over 20 km/h limit
    });

    expect(result.violations.some((v) => v.eventType === 'SPEED_VIOLATION')).toBe(true);
  });

  it('should detect security breach when unauthorized subject enters restricted zone', async () => {
    await service.createZone(tenantId, {
      name: 'High Security Chemical Storage',
      code: 'ZONE_CHEM_VAULT',
      fenceType: 'CIRCLE',
      centerLatitude: 19.076,
      centerLongitude: 72.8777,
      radiusMeters: 80,
      isRestricted: true,
      allowedRoles: ['HAZMAT_SUPERVISOR'],
    });

    const result = await service.processLocationPing(tenantId, {
      subjectType: 'VISITOR',
      subjectId: 'vis_guest_99',
      subjectName: 'Uncredentialed Guest',
      subjectRole: 'GUEST',
      latitude: 19.07601,
      longitude: 72.87771,
    });

    expect(result.violations.some((v) => v.eventType === 'SECURITY_BREACH')).toBe(true);
  });

  it('should return real-time inventory of inside subjects with dwell duration', async () => {
    await service.createZone(tenantId, {
      name: 'Fleet Hub A',
      code: 'ZONE_HUB_A',
      fenceType: 'CIRCLE',
      centerLatitude: 19.076,
      centerLongitude: 72.8777,
      radiusMeters: 400,
    });

    await service.processLocationPing(tenantId, {
      subjectType: 'DRIVER',
      subjectId: 'drv_active_01',
      subjectName: 'Marcus Vance',
      latitude: 19.0761,
      longitude: 72.8778,
    });

    const inventory = await service.getInventory(tenantId);
    expect(inventory.length).toBeGreaterThanOrEqual(1);
    expect(inventory.some((i) => i.subjectId === 'drv_active_01')).toBe(true);
  });

  it('should generate dwell report and violation statistics', async () => {
    const summary = await service.getViolationsSummary(tenantId);
    expect(summary).toBeDefined();
    expect(summary.byZone).toBeDefined();
  });
});
