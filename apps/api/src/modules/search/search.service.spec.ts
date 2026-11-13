/**
 * @fileoverview Search Service Unit Tests
 */

import { SearchService } from './search.service';

describe('SearchService (Module 18)', () => {
  let service: SearchService;
  const tenantA = 'tenant_search_a';
  const tenantB = 'tenant_search_b';

  beforeEach(() => {
    service = new SearchService();
  });

  it('should index and search documents with weighted relevance and faceting', async () => {
    await service.indexDocument(tenantA, {
      id: 'doc_1',
      entityType: 'Article',
      title: 'Microservices Architecture with NestJS',
      body: 'This guide explores domain-driven design, event streaming, and clean boundaries.',
      tags: ['architecture', 'backend'],
    });

    await service.indexDocument(tenantA, {
      id: 'doc_2',
      entityType: 'Ticket',
      title: 'Fix NestJS pipeline timeout',
      body: 'The CI pipeline times out when running integration tests.',
      tags: ['backend', 'bug'],
    });

    // Query for 'microservices'
    const res1 = await service.search(tenantA, { q: 'microservices' });
    expect(res1.total).toBe(1);
    expect(res1.results[0].id).toBe('doc_1');
    expect(res1.facets.entityTypes['Article']).toBe(1);

    // Query for 'NestJS' (matches both, but doc_1 and doc_2 have it in title)
    const res2 = await service.search(tenantA, { q: 'NestJS' });
    expect(res2.total).toBe(2);
    expect(res2.facets.tags['backend']).toBe(2);
    expect(res2.facets.tags['architecture']).toBe(1);
  });

  it('should support fuzzy matching for typos', async () => {
    await service.indexDocument(tenantA, {
      id: 'doc_auth',
      entityType: 'SecurityDoc',
      title: 'Authentication and Authorization Guide',
      body: 'Detailed secrets management and cryptographic hashing.',
    });

    // Misspelled query 'authentcation'
    const res = await service.search(tenantA, { q: 'authentcation', fuzzy: true });
    expect(res.total).toBe(1);
    expect(res.results[0].id).toBe('doc_auth');
  });

  it('should enforce tenant isolation in search results', async () => {
    await service.indexDocument(tenantA, {
      id: 'doc_a',
      entityType: 'Report',
      title: 'Confidential Strategy Tenant A',
      body: 'Strategic plans for 2026.',
    });

    await service.indexDocument(tenantB, {
      id: 'doc_b',
      entityType: 'Report',
      title: 'Confidential Strategy Tenant B',
      body: 'Strategic plans for 2026.',
    });

    const resA = await service.search(tenantA, { q: 'Confidential' });
    expect(resA.total).toBe(1);
    expect(resA.results[0].id).toBe('doc_a');

    const resB = await service.search(tenantB, { q: 'Confidential' });
    expect(resB.total).toBe(1);
    expect(resB.results[0].id).toBe('doc_b');
  });
});
