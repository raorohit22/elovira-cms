import { Test, TestingModule } from '@nestjs/testing';
import { TelematicsService } from './telematics.service';
import { calculateHaversineDistance } from './telematics.calculator';

describe('TelematicsService (Wave 5.2 - Real-Time Telematics & Tracking)', () => {
  let service: TelematicsService;
  const tenantId = 'tenant_telematics_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TelematicsService],
    }).compile();

    service = module.get<TelematicsService>(TelematicsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Haversine Distance Calculator', () => {
    it('should compute distance accurately between two GPS points', () => {
      // 1 degree latitude is approx 111,139 meters
      const dist = calculateHaversineDistance(40.7128, -74.006, 40.7228, -74.006);
      expect(dist).toBeGreaterThan(1100);
      expect(dist).toBeLessThan(1120);
    });
  });

  describe('Ping Ingestion, Speed Limit & Geofence Breaches', () => {
    it('should ingest telemetry pings, track live state, and detect speed violations', async () => {
      // 1. Ingest normal ping
      const res1 = await service.ingestPing(tenantId, {
        vehicleId: 'veh_01',
        latitude: 37.7749,
        longitude: -122.4194,
        speedKmh: 65,
        headingDegrees: 180,
        engineStatus: 'MOVING',
      });

      expect(res1.ping.id).toBeDefined();
      expect(res1.alerts.length).toBe(0);

      // Verify live state
      const live = await service.getLiveVehicleState(tenantId, 'veh_01');
      expect(live.totalPings).toBe(1);
      expect(live.lastPing.speedKmh).toBe(65);

      // 2. Ingest speeding ping (125 km/h)
      const res2 = await service.ingestPing(tenantId, {
        vehicleId: 'veh_01',
        latitude: 37.7755,
        longitude: -122.418,
        speedKmh: 125,
        headingDegrees: 185,
        engineStatus: 'MOVING',
      });

      expect(res2.alerts.length).toBe(1);
      expect(res2.alerts[0].alertType).toBe('SPEED_LIMIT_EXCEEDED');
      expect(res2.alerts[0].severity).toBe('HIGH');
    });

    it('should detect geofence exit breach when vehicle leaves perimeter', async () => {
      // Create geofence: 500m radius around SF downtown
      const geofence = await service.createGeofence(tenantId, {
        name: 'SF Warehouse Hub',
        centerLat: 37.7749,
        centerLng: -122.4194,
        radiusMeters: 500,
        alertOnExit: true,
      });

      // 1. Vehicle is inside geofence (distance ~ 0)
      const pingInside = await service.ingestPing(tenantId, {
        vehicleId: 'veh_02',
        latitude: 37.7749,
        longitude: -122.4194,
        speedKmh: 30,
        headingDegrees: 90,
        engineStatus: 'MOVING',
      });
      expect(pingInside.alerts.length).toBe(0);

      // 2. Vehicle exits geofence (2.5 km away)
      const pingOutside = await service.ingestPing(tenantId, {
        vehicleId: 'veh_02',
        latitude: 37.795,
        longitude: -122.4194,
        speedKmh: 50,
        headingDegrees: 90,
        engineStatus: 'MOVING',
      });

      expect(pingOutside.alerts.length).toBe(1);
      expect(pingOutside.alerts[0].alertType).toBe('GEOFENCE_BREACH');
      expect(pingOutside.alerts[0].severity).toBe('CRITICAL');

      // Acknowledge alert
      const ack = await service.acknowledgeAlert(tenantId, pingOutside.alerts[0].id);
      expect(ack.acknowledged).toBe(true);

      const unack = await service.listAlerts(tenantId, true);
      expect(unack.length).toBe(0);
    });
  });
});
