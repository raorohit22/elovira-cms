/**
 * @fileoverview Numbering Service Unit Tests
 */

import { NumberingService } from './numbering.service';

describe('NumberingService (Module 26)', () => {
  let service: NumberingService;
  const tenantA = 'tenant_num_a';

  beforeEach(() => {
    service = new NumberingService();
  });

  it('should format sequential numbers with padded zeroes and date replacement', async () => {
    await service.configureSeries(tenantA, {
      seriesKey: 'INV',
      prefix: 'INV',
      pattern: '{PREFIX}-{YYYY}-{#####}',
      padding: 5,
      step: 1,
    });

    const num1 = await service.generateNextNumber(tenantA, 'INV');
    const num2 = await service.generateNextNumber(tenantA, 'INV');

    const year = new Date().getUTCFullYear();
    expect(num1).toBe(`INV-${year}-00001`);
    expect(num2).toBe(`INV-${year}-00002`);
  });

  it('should reset sequence counter on manual reset request', async () => {
    await service.configureSeries(tenantA, {
      seriesKey: 'PO',
      prefix: 'PO',
      pattern: '{PREFIX}-{#####}',
      padding: 4,
    });

    await service.generateNextNumber(tenantA, 'PO');
    await service.generateNextNumber(tenantA, 'PO');

    await service.resetSeries(tenantA, 'PO', 10);
    const num = await service.generateNextNumber(tenantA, 'PO');
    expect(num).toBe('PO-0011');
  });
});
