import { Test, TestingModule } from '@nestjs/testing';
import { TransportationService } from './transportation.service';
import { BadRequestException } from '@nestjs/common';

describe('TransportationService (Wave 3.2 - TMS & ePOD Geofencing)', () => {
  let service: TransportationService;
  const tenantId = 'tenant_tms_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TransportationService],
    }).compile();

    service = module.get<TransportationService>(TransportationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Route Dispatch & Geofenced Proof of Delivery', () => {
    it('should assign driver, complete stops, and enforce <= 100m Haversine geofence for ePOD', async () => {
      // 1. Create Vehicle and Driver
      const vehicle = await service.createVehicle(tenantId, {
        plateNumber: 'VAN-8899',
        vehicleType: 'Sprinter Van',
        maxPayloadKg: 1500,
        maxCubicM: 12.0,
      });

      const driver = await service.createDriver(tenantId, {
        driverName: 'John Courier',
        licenseNumber: 'DL-992381',
        phone: '+1-555-0199',
      });

      // 2. Create Multi-Stop Transport Order (Pickup at Warehouse, Dropoff at Customer)
      // Customer Dropoff Target: 37.7749, -122.4194 (San Francisco)
      const order = await service.createTransportOrder(tenantId, {
        trackingNumber: 'TRK-2026-001',
        scheduledPickupAt: '2026-08-01T08:00:00.000Z',
        waypoints: [
          { sequenceIndex: 0, waypointType: 'PICKUP', locationName: 'Distribution Hub', latitude: 37.7833, longitude: -122.4167 },
          { sequenceIndex: 1, waypointType: 'DROPOFF', locationName: 'Customer Office', latitude: 37.7749, longitude: -122.4194 },
        ],
      });

      expect(order.status).toBe('CREATED');

      // 3. Dispatch Driver
      await service.assignDriver(tenantId, order.id, driver.id, vehicle.id);

      // 4. Test Monotonicity Violation: Attempting to submit ePOD for Stop 1 before Stop 0 is departed
      await expect(
        service.completeDeliveryWithEpod(tenantId, order.id, order.waypoints[1].id, {
          recipientName: 'Alice Recipient',
          signatureUrl: 'https://cdn.example.com/sig1.png',
          deviceLatitude: 37.7749,
          deviceLongitude: -122.4194,
        }),
      ).rejects.toThrow(BadRequestException);

      // Complete Stop 0 (Pickup)
      order.waypoints[0].status = 'DEPARTED';

      // 5. Test Geofence Violation: Driver transmits ePOD 5km away (37.7300, -122.4194)
      await expect(
        service.completeDeliveryWithEpod(tenantId, order.id, order.waypoints[1].id, {
          recipientName: 'Alice Recipient',
          signatureUrl: 'https://cdn.example.com/sig1.png',
          deviceLatitude: 37.7300,
          deviceLongitude: -122.4194,
        }),
      ).rejects.toThrow(BadRequestException);

      // 6. Test Valid ePOD within 50 meters (37.77492, -122.41942)
      const pod = await service.completeDeliveryWithEpod(tenantId, order.id, order.waypoints[1].id, {
        recipientName: 'Alice Recipient',
        signatureUrl: 'https://cdn.example.com/sig1.png',
        deviceLatitude: 37.77492,
        deviceLongitude: -122.41942,
      });

      expect(pod.recipientName).toBe('Alice Recipient');
      expect(order.status).toBe('COMPLETED');
      expect(driver.status).toBe('AVAILABLE');
    });
  });
});
