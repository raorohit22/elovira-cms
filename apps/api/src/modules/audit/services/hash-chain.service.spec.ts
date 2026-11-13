import { Test, TestingModule } from '@nestjs/testing';
import { HashChainService } from './hash-chain.service';

describe('HashChainService (Cryptographic Non-Repudiation Standard)', () => {
  let service: HashChainService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HashChainService],
    }).compile();

    service = module.get<HashChainService>(HashChainService);
  });

  it('should construct valid genesis and sequential hash-linked blocks', async () => {
    const block0 = await service.appendBlock('tenant_hc', { action: 'USER_CREATED', email: 'test@corp.com' });
    expect(block0.blockIndex).toBe(0);
    expect(block0.prevHash).toBe('0000000000000000000000000000000000000000000000000000000000000000');
    expect(block0.currentHash).toBeDefined();

    const block1 = await service.appendBlock('tenant_hc', { action: 'ROLE_ASSIGNED', role: 'ADMIN' });
    expect(block1.blockIndex).toBe(1);
    expect(block1.prevHash).toBe(block0.currentHash);

    const verification = await service.verifyChain('tenant_hc');
    expect(verification.verified).toBe(true);
    expect(verification.totalBlocks).toBe(2);
    expect(verification.tamperedBlockIndex).toBeNull();
  });

  it('should detect and pinpoint direct tampering in chain', async () => {
    await service.appendBlock('tenant_hc2', { balance: 100 });
    const block1 = await service.appendBlock('tenant_hc2', { balance: 200 });

    // Simulate fraudulent database update
    block1.currentHash = 'forged_hash_value_12345';

    const verification = await service.verifyChain('tenant_hc2');
    expect(verification.verified).toBe(false);
    expect(verification.tamperedBlockIndex).toBe(1);
  });
});
