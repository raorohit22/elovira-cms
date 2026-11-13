import { Test, TestingModule } from '@nestjs/testing';
import { PreparedReportsService } from './prepared-reports.service';

describe('PreparedReportsService (Heavy Query Offloading Standard)', () => {
  let service: PreparedReportsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PreparedReportsService],
    }).compile();

    service = module.get<PreparedReportsService>(PreparedReportsService);
  });

  it('should enqueue heavy report and generate parquet snapshot metadata', async () => {
    const report = await service.requestReport('tenant_rep', 'usr_finance', 'Full General Ledger 2026', { fiscalYear: 2026 });
    expect(report.id).toBeDefined();
    expect(report.status).toBe('COMPLETED');
    expect(report.rowCount).toBe(12500);
    expect(report.resultUri).toContain('.parquet');
  });
});
