import { ScopedRepository, BaseEntity } from './scoped-repository.base';
import { RequestContext } from '../../common/context/request-context';
import { ForbiddenException } from '@nestjs/common';

interface MockDocument extends BaseEntity {
  title: string;
  amount: number;
}

class TestDocumentRepository extends ScopedRepository<MockDocument> {
  constructor() {
    super('MockDocument');
  }
}

describe('ScopedRepository (Deterministic Multi-Tenant Data Isolation)', () => {
  let repository: TestDocumentRepository;

  beforeEach(() => {
    repository = new TestDocumentRepository();
  });

  it('should throw ForbiddenException if tenant context is missing', async () => {
    await expect(repository.find()).rejects.toThrow(ForbiddenException);
    await expect(repository.create({ title: 'Invoice 1', amount: 100 })).rejects.toThrow(ForbiddenException);
  });

  it('should isolate records strictly by tenantId', async () => {
    // Create record in Tenant A
    const docA = await repository.create(
      { title: 'Confidential Tenant A Record', amount: 5000 },
      'tenant_A',
    );
    expect(docA.tenantId).toBe('tenant_A');
    expect(docA.id).toBeDefined();

    // Create record in Tenant B
    const docB = await repository.create(
      { title: 'Confidential Tenant B Record', amount: 9000 },
      'tenant_B',
    );
    expect(docB.tenantId).toBe('tenant_B');

    // Query as Tenant A
    const resultsA = await repository.find({}, 'tenant_A');
    expect(resultsA.length).toBe(1);
    expect(resultsA[0].title).toBe('Confidential Tenant A Record');

    // Query as Tenant B
    const resultsB = await repository.find({}, 'tenant_B');
    expect(resultsB.length).toBe(1);
    expect(resultsB[0].title).toBe('Confidential Tenant B Record');

    // Tenant B cannot fetch Tenant A record by ID
    const crossTenantFetch = await repository.findById(docA.id, 'tenant_B');
    expect(crossTenantFetch).toBeNull();

    // Tenant B cannot update Tenant A record
    const crossTenantUpdate = await repository.update(docA.id, { amount: 0 }, 'tenant_B');
    expect(crossTenantUpdate).toBeNull();

    // Tenant B cannot delete Tenant A record
    const crossTenantDelete = await repository.delete(docA.id, 'tenant_B');
    expect(crossTenantDelete).toBe(false);
  });
});
