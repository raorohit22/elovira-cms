import { Test, TestingModule } from '@nestjs/testing';
import { DeviceAnomalyService } from './device-anomaly.service';

describe('DeviceAnomalyService (Impossible-Travel Telemetry Standard)', () => {
  let service: DeviceAnomalyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeviceAnomalyService],
    }).compile();

    service = module.get<DeviceAnomalyService>(DeviceAnomalyService);
  });

  it('should accurately calculate physical Haversine distance between coordinates', () => {
    // New York (40.7128, -74.0060) to London (51.5074, -0.1278) ~5570 km
    const distance = service.calculateHaversineDistance(40.7128, -74.006, 51.5074, -0.1278);
    expect(Math.round(distance)).toBeGreaterThan(5500);
    expect(Math.round(distance)).toBeLessThan(5650);
  });

  it('should evaluate login and flag unrecognized devices', async () => {
    const res = await service.evaluateLogin('tenant_sec', {
      userId: 'usr_mark',
      deviceFingerprint: 'dev_macbook_pro_16',
      ipAddress: '198.51.100.1',
      latitude: 40.7128,
      longitude: -74.006,
    });

    expect(res.userId).toBe('usr_mark');
    expect(res.requiresMfa).toBe(true);
    expect(res.reasons).toContain('Unrecognized device fingerprint');
  });
});
