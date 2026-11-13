import { Test, TestingModule } from '@nestjs/testing';
import { RecordLockService } from './record-lock.service';

describe('RecordLockService (Collaborative Concurrency Standard)', () => {
  let service: RecordLockService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RecordLockService],
    }).compile();

    service = module.get<RecordLockService>(RecordLockService);
  });

  it('should acquire lock for User A and trigger collision warning for User B', async () => {
    // User A acquires lock
    const resA = await service.acquireLock('tenant_lck', 'Invoice', 'inv_200', 'usr_alice', 30);
    expect(resA.acquired).toBe(true);
    expect(resA.collisionWarning).toBe(false);

    // User B attempts to edit same invoice
    const resB = await service.acquireLock('tenant_lck', 'Invoice', 'inv_200', 'usr_bob', 30);
    expect(resB.acquired).toBe(false);
    expect(resB.collisionWarning).toBe(true);
    expect(resB.currentHolder?.userId).toBe('usr_alice');

    // Alice releases lock
    await service.releaseLock('tenant_lck', 'Invoice', 'inv_200', 'usr_alice');

    // Bob can now acquire lock
    const resB2 = await service.acquireLock('tenant_lck', 'Invoice', 'inv_200', 'usr_bob', 30);
    expect(resB2.acquired).toBe(true);
  });
});
