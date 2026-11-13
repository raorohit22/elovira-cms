/**
 * @fileoverview Data Exchange Service Unit Tests
 */

import { DataExchangeService } from './data-exchange.service';

describe('DataExchangeService (Module 23)', () => {
  let service: DataExchangeService;
  const tenantA = 'tenant_import_a';

  beforeEach(() => {
    service = new DataExchangeService();
  });

  it('should process import chunks and aggregate row errors accurately', async () => {
    const job = await service.startImportJob(tenantA, {
      entityType: 'Customer',
      format: 'csv',
      totalRows: 3,
      isDryRun: true,
    });

    expect(job.status).toBe('pending');

    const updated = await service.processChunk(tenantA, job.id, [
      { name: 'Acme Corp', email: 'corp@acme.com' }, // valid
      { foo: 'invalid' }, // invalid (no name/id/email)
      { name: 'Beta Ltd', email: 'info@beta.com' }, // valid
    ]);

    expect(updated.processedRows).toBe(3);
    expect(updated.successfulRows).toBe(2);
    expect(updated.failedRows).toBe(1);
    expect(updated.errors.length).toBe(1);
    expect(updated.errors[0].row).toBe(2);
  });

  it('should export records to RFC 4180 compliant CSV', () => {
    const records = [
      { id: '1', name: 'Alpha, Inc.', city: 'New York' },
      { id: '2', name: 'Beta "Pro"', city: 'London' },
    ];

    const csv = service.exportToCsv(records);
    expect(csv).toContain('id,name,city');
    expect(csv).toContain('1,"Alpha, Inc.",New York');
    expect(csv).toContain('2,"Beta ""Pro""",London');
  });
});
