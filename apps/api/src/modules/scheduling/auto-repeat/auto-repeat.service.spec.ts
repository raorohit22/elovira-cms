import { Test, TestingModule } from '@nestjs/testing';
import { AutoRepeatService } from './auto-repeat.service';

describe('AutoRepeatService (Frappe Recurring Engine Standard)', () => {
  let service: AutoRepeatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AutoRepeatService],
    }).compile();

    service = module.get<AutoRepeatService>(AutoRepeatService);
  });

  it('should accurately calculate next calendar date for frequencies', () => {
    expect(service.calculateNextDate('DAILY', '2026-10-01')).toBe('2026-10-02');
    expect(service.calculateNextDate('WEEKLY', '2026-10-01')).toBe('2026-10-08');
    expect(service.calculateNextDate('MONTHLY', '2026-10-01')).toBe('2026-11-01');
    expect(service.calculateNextDate('YEARLY', '2026-10-01')).toBe('2027-10-01');
  });

  it('should register recurrence schedule and execute cloned copies', async () => {
    const rule = await service.createRule('tenant_ar', {
      entityType: 'Invoice',
      referenceId: 'inv_base',
      frequency: 'MONTHLY',
      startDate: '2026-10-15',
    });

    expect(rule.id).toBeDefined();
    expect(rule.nextExecutionDate).toBe('2026-11-15');

    const execution = await service.executeRule('tenant_ar', rule.id);
    expect(execution.clonedId).toBe('inv_base-REC-1');
    expect(execution.totalExecutions).toBe(1);
    expect(execution.nextExecutionDate).toBe('2026-12-15');
  });
});
