import { Test, TestingModule } from '@nestjs/testing';
import { BulkImportValidatorService } from './bulk-import-validator.service';

describe('BulkImportValidatorService (Dry-Run Migration Standard)', () => {
  let service: BulkImportValidatorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BulkImportValidatorService],
    }).compile();

    service = module.get<BulkImportValidatorService>(BulkImportValidatorService);
  });

  it('should perform dry-run simulation and catch row errors without committing', async () => {
    const mapping = { 'Client Name': 'name', 'Contact Email': 'email', 'Credit Line': 'creditLimit' };
    const rows = [
      { 'Client Name': 'Acme', 'Contact Email': 'info@acme.com', 'Credit Line': 50000 },
      { 'Client Name': '', 'Contact Email': 'not-an-email', 'Credit Line': -500 }, // 3 errors
    ];

    const result = await service.processImport('tenant_imp', 'Customer', mapping, rows, true);
    expect(result.isDryRun).toBe(true);
    expect(result.isValid).toBe(false);
    expect(result.validRowCount).toBe(1);
    expect(result.errorRowCount).toBe(3);
    expect(result.persistedCount).toBe(0); // Dry-run guarantees 0 persisted records
  });
});
