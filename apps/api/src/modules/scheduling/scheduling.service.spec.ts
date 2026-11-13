/**
 * @fileoverview Scheduling Service Unit Tests
 */

import { SchedulingService } from './scheduling.service';

describe('SchedulingService (Module 19)', () => {
  let service: SchedulingService;
  const tenantA = 'tenant_sched_a';
  const tenantB = 'tenant_sched_b';

  beforeEach(() => {
    service = new SchedulingService();
  });

  it('should register and list scheduled tasks isolated by tenant', async () => {
    const taskA = await service.registerTask(tenantA, {
      name: 'Nightly Sync',
      cronExpression: '0 2 * * *',
      targetService: 'sync-service',
      action: 'runFullSync',
    });

    expect(taskA.id).toBeDefined();
    expect(taskA.name).toBe('Nightly Sync');
    expect(taskA.isActive).toBe(true);

    const listA = await service.listTasks(tenantA);
    const listB = await service.listTasks(tenantB);

    expect(listA.length).toBe(1);
    expect(listB.length).toBe(0);
  });

  it('should toggle task active status and audit executions', async () => {
    const task = await service.registerTask(tenantA, {
      name: 'Hourly Ping',
      cronExpression: '0 * * * *',
      targetService: 'monitor',
      action: 'ping',
    });

    const toggled = await service.toggleTask(tenantA, task.id, false);
    expect(toggled.isActive).toBe(false);

    const exec = await service.recordExecution(tenantA, task.id, 'success', 150, 'Ping OK');
    expect(exec.status).toBe('success');
    expect(exec.durationMs).toBe(150);

    const history = await service.getExecutionHistory(tenantA, task.id);
    expect(history.length).toBe(1);
    expect(history[0].output).toBe('Ping OK');
  });

  it('should calculate operational business hours accurately', async () => {
    await service.configureCalendar(tenantA, {
      name: 'Office Working Hours',
      businessDays: [1, 2, 3, 4, 5], // Mon-Fri
      startTime: '09:00',
      endTime: '17:00',
      holidays: ['2026-12-25'],
    });

    // Thursday at 11:30 UTC -> Working hour
    const workThursday = new Date('2026-10-15T11:30:00Z');
    const res1 = await service.isBusinessTime(tenantA, workThursday);
    expect(res1.isBusinessTime).toBe(true);

    // Thursday at 20:00 UTC -> After hours
    const nightThursday = new Date('2026-10-15T20:00:00Z');
    const res2 = await service.isBusinessTime(tenantA, nightThursday);
    expect(res2.isBusinessTime).toBe(false);
    expect(res2.reason).toContain('outside operational shift hours');

    // Sunday -> Non-business day
    const sunday = new Date('2026-10-18T10:00:00Z');
    const res3 = await service.isBusinessTime(tenantA, sunday);
    expect(res3.isBusinessTime).toBe(false);

    // Holiday -> Non-working
    const holiday = new Date('2026-12-25T10:00:00Z');
    const res4 = await service.isBusinessTime(tenantA, holiday);
    expect(res4.isBusinessTime).toBe(false);
    expect(res4.reason).toContain('operational holiday');
  });
});
