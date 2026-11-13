/**
 * @fileoverview Migrations Service Unit Tests
 */

import { MigrationsService } from './migrations.service';

describe('MigrationsService (Module 34)', () => {
  let service: MigrationsService;
  const tenantA = 'tenant_mig_a';

  beforeEach(() => {
    service = new MigrationsService();
  });

  it('should register and execute stepwise migration plans', async () => {
    const plan = await service.registerMigration(tenantA, {
      name: 'V2 Customer Loyalty Program',
      version: 2,
      steps: [
        { stepNumber: 1, name: 'Add points column', targetEntity: 'Customer', action: 'addColumn' },
        { stepNumber: 2, name: 'Backfill baseline 100 points', targetEntity: 'Customer', action: 'backfill' },
      ],
    });

    expect(plan.status).toBe('pending');
    expect(plan.steps.length).toBe(2);

    const executed = await service.executeMigration(tenantA, plan.id);
    expect(executed.status).toBe('completed');
    expect(executed.executedSteps).toBe(2);
    expect(executed.completedAt).toBeDefined();
  });

  it('should save and update incremental sync checkpoints', async () => {
    await service.saveCheckpoint(tenantA, {
      remoteSource: 'salesforce-contacts',
      recordsSynced: 50,
      cursor: 'cursor_page_1',
    });

    await service.saveCheckpoint(tenantA, {
      remoteSource: 'salesforce-contacts',
      recordsSynced: 75,
      cursor: 'cursor_page_2',
    });

    const chk = await service.getCheckpoint(tenantA, 'salesforce-contacts');
    expect(chk).toBeDefined();
    expect(chk!.recordsSynced).toBe(125);
    expect(chk!.cursor).toBe('cursor_page_2');
  });
});
