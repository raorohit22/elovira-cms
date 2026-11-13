/**
 * @fileoverview Unit Test Suite for ProjectsService
 * @module modules/projects/projects.service.spec
 */

import { ProjectsService } from './projects.service';

describe('ProjectsService (ERPNext Project Lifecycle)', () => {
  let service: ProjectsService;
  const tenantId = 'tenant_test_projects';

  beforeEach(() => {
    service = new ProjectsService();
  });

  it('should create an enterprise project with budget and billing rate', async () => {
    const project = await service.createProject(tenantId, {
      projectCode: 'PRJ-2026-CLOUD',
      projectName: 'Multi-Cloud Kubernetes Migration',
      customerId: 'cust_acme_corp',
      startDate: '2026-02-01',
      totalBudget: 150000,
      billingRate: 175,
    });

    expect(project.id).toBeDefined();
    expect(project.projectCode).toBe('PRJ-2026-CLOUD');
    expect(project.totalBudget).toBe(150000);

    const retrieved = await service.getProject(tenantId, project.id);
    expect(retrieved.projectName).toBe('Multi-Cloud Kubernetes Migration');
  });

  it('should create project tasks with dependencies and milestones', async () => {
    const project = await service.createProject(tenantId, {
      projectCode: 'PRJ-2026-SEC',
      projectName: 'Zero-Trust Architecture Audit',
      startDate: '2026-03-01',
    });

    const task1 = await service.createTask(tenantId, {
      projectId: project.id,
      taskName: 'Network Perimeter Vulnerability Scan',
      isMilestone: false,
      expectedDurationDays: 5,
    });

    const task2 = await service.createTask(tenantId, {
      projectId: project.id,
      taskName: 'Executive Risk Sign-off',
      isMilestone: true,
      expectedDurationDays: 1,
    });

    const dep = await service.addDependency(tenantId, {
      predecessorTaskId: task1.id,
      successorTaskId: task2.id,
      dependencyType: 'FINISH_TO_START',
    });

    expect(dep.id).toBeDefined();
    expect(dep.predecessorTaskId).toBe(task1.id);
    expect(dep.successorTaskId).toBe(task2.id);
  });

  it('should record billable timesheet and calculate costing vs billing amounts', async () => {
    const project = await service.createProject(tenantId, {
      projectCode: 'PRJ-2026-DEV',
      projectName: 'FinTech Payment Gateway Engine',
      startDate: '2026-01-01',
      billingRate: 160,
    });

    const act = await service.createActivityType(tenantId, {
      activityName: 'Backend Core Architecture',
      standardCostingRate: 75,
      standardBillingRate: 160,
    });

    const timesheet = await service.submitTimesheet(tenantId, {
      timesheetCode: 'TS-2026-W01',
      employeeId: 'emp_lead_architect',
      projectId: project.id,
      startDate: '2026-01-05',
      endDate: '2026-01-09',
      entries: [
        {
          activityTypeId: act.id,
          fromTime: '2026-01-05T09:00:00Z',
          toTime: '2026-01-05T17:00:00Z',
          hours: 32,
          isBillable: true,
        },
        {
          activityTypeId: act.id,
          fromTime: '2026-01-09T09:00:00Z',
          toTime: '2026-01-09T17:00:00Z',
          hours: 8,
          isBillable: false, // Internal documentation
        },
      ],
    });

    expect(timesheet.totalBillableHours).toBe(32);
    expect(timesheet.totalNonBillableHours).toBe(8);
    expect(timesheet.totalBillableAmount).toBe(5120); // 32 * 160
    expect(timesheet.totalCostingAmount).toBe(2000);  // 40 * 50

    // Bill the timesheet
    const billedResult = await service.billTimesheet(tenantId, timesheet.id);
    expect(billedResult.status).toBe('BILLED');
    expect(billedResult.billedAmount).toBe(5120);
  });
});
