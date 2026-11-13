/**
 * @fileoverview API Key Service Unit Tests
 */

import { ApiKeyService } from './api-key.service';

describe('ApiKeyService (Module 1 Extension)', () => {
  let service: ApiKeyService;
  const tenantA = 'tenant_iam_ak';

  beforeEach(() => {
    service = new ApiKeyService();
  });

  it('should mint API keys, validate raw key securely, and reject invalid keys', async () => {
    const created = await service.createApiKey(tenantA, 'Server Sync Key', ['read:data', 'write:data']);

    expect(created.rawKey).toBeDefined();
    expect(created.keyPrefix).toBeDefined();
    expect(created.rawKey.startsWith(created.keyPrefix)).toBe(true);

    // Validate correct key
    const valResult = await service.validateApiKey(created.rawKey);
    expect(valResult.isValid).toBe(true);
    expect(valResult.tenantId).toBe(tenantA);
    expect(valResult.permissions).toEqual(['read:data', 'write:data']);

    // Validate corrupted key
    const badKey = `${created.rawKey}bad`;
    const badResult = await service.validateApiKey(badKey);
    expect(badResult.isValid).toBe(false);

    // Revoke key
    await service.revokeApiKey(tenantA, created.id);
    const afterRevoke = await service.validateApiKey(created.rawKey);
    expect(afterRevoke.isValid).toBe(false);
  });
});
