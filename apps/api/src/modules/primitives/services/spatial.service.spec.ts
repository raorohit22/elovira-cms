import { Test, TestingModule } from '@nestjs/testing';
import { SpatialService } from './spatial.service';

describe('SpatialService (Fleetbase PostGIS Geospatial Standard)', () => {
  let service: SpatialService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SpatialService],
    }).compile();

    service = module.get<SpatialService>(SpatialService);
  });

  it('should calculate distance and compass bearing between coordinates', () => {
    const res = service.calculateDistance(40.7128, -74.006, 34.0522, -118.2437); // NYC to LA
    expect(res.distanceKm).toBeGreaterThan(3900);
    expect(res.distanceMiles).toBeGreaterThan(2400);
    expect(res.bearingDegrees).toBeDefined();
  });

  it('should evaluate point-in-polygon containment via Ray-Casting', () => {
    const manhattanBoundingBox = [
      { lat: 40.8, lon: -74.02 },
      { lat: 40.8, lon: -73.93 },
      { lat: 40.7, lon: -73.93 },
      { lat: 40.7, lon: -74.02 },
    ];

    // Times Square (inside)
    const insideRes = service.evaluateGeofence('Manhattan Zone', 40.758, -73.9855, manhattanBoundingBox);
    expect(insideRes.isInside).toBe(true);

    // Brooklyn outside polygon
    const outsideRes = service.evaluateGeofence('Manhattan Zone', 40.6782, -73.9442, manhattanBoundingBox);
    expect(outsideRes.isInside).toBe(false);
  });
});
