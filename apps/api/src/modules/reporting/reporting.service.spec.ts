/**
 * @fileoverview Reporting Service Unit Tests
 */

import { ReportingService } from './reporting.service';

describe('ReportingService (Module 24)', () => {
  let service: ReportingService;
  const tenantA = 'tenant_rep_a';

  beforeEach(() => {
    service = new ReportingService();
  });

  it('should group data and compute count, sum, and average accurately', async () => {
    const report = await service.createReport(tenantA, {
      name: 'Sales By Region',
      entityType: 'Sale',
      groupBy: ['region'],
      metrics: [
        { field: 'amount', fn: 'count', alias: 'txCount' },
        { field: 'amount', fn: 'sum', alias: 'totalAmount' },
        { field: 'amount', fn: 'avg', alias: 'avgAmount' },
      ],
    });

    const dataset = [
      { region: 'East', amount: 100 },
      { region: 'East', amount: 200 },
      { region: 'West', amount: 300 },
    ];

    const result = await service.executeReport(tenantA, report.id, dataset);

    expect(result.rows.length).toBe(2);

    const eastRow = result.rows.find((r) => r.region === 'East');
    expect(eastRow).toBeDefined();
    expect(eastRow!.txCount).toBe(2);
    expect(eastRow!.totalAmount).toBe(300);
    expect(eastRow!.avgAmount).toBe(150);

    const westRow = result.rows.find((r) => r.region === 'West');
    expect(westRow).toBeDefined();
    expect(westRow!.txCount).toBe(1);
    expect(westRow!.totalAmount).toBe(300);

    // Grand totals
    expect(result.summary.totalAmount).toBe(600);
    expect(result.summary.txCount).toBe(3);
    expect(result.summary.avgAmount).toBe(200);
  });
});
