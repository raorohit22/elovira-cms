import { ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service';

describe('RedisService fallback and reconnect configuration', () => {
  it('stores and increments keys in memory fallback when Redis is unavailable', async () => {
    const mockConfig = {
      get: jest.fn((key: string, defaultVal?: unknown) => {
        if (key === 'app.redis.host') return '127.0.0.1';
        if (key === 'app.redis.port') return 63999;
        return defaultVal;
      }),
    } as unknown as ConfigService;

    const service = new RedisService(mockConfig);
    // Simulate disconnected fallback mode cleanly without real Redis
    (service as any).useMemoryFallback = true;

    await service.set('test:key', 'ok', 30);
    expect(await service.get('test:key')).toBe('ok');
    expect(await service.incr('test:counter', 30)).toBe(1);
    expect(await service.incr('test:counter', 30)).toBe(2);
    await service.del('test:key');
    expect(await service.get('test:key')).toBeNull();
    service.onModuleDestroy();
  });

  it('re-enables retry backoff only after an active connection was established', () => {
    const mockConfig = {
      get: jest.fn((_k: string, d?: unknown) => d),
    } as unknown as ConfigService;
    const service = new RedisService(mockConfig);
    service.onModuleInit();

    const retryStrategy = (service as any).client?.options?.retryStrategy;
    expect(typeof retryStrategy).toBe('function');
    expect(retryStrategy(1)).toBeNull();

    (service as any).hasConnectedOnce = true;
    expect(retryStrategy(2)).toBe(1000);

    service.onModuleDestroy();
    expect(retryStrategy(3)).toBeNull();
  });
});
