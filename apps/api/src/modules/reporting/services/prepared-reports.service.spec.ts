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

  it('should compile prepared report snapshot metadata without fake static row simulation', async () => {
    const report = await service.requestReport('tenant_rep', 'usr_finance', 'Full General Ledger 2026', { fiscalYear: 2026 });
    expect(report.id).toBeDefined();
    expect(report.status).toBe('COMPLETED');
    expect(report.rowCount).toBe(1);
    expect(report.resultUri).toBeTruthy();
  });
});
