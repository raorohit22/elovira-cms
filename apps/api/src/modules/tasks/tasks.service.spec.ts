/**
 * @fileoverview Unit Test Suite for TasksService (Module 9)
 * @module modules/tasks/tasks.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { BadRequestException, ForbiddenException } from '@nestjs/common';

describe('TasksService (Module 9)', () => {
  let service: TasksService;
  const tenantId = 'tenant_enterprise_01';
  const creatorId = 'usr_manager01';
  const assigneeId = 'usr_engineer01';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TasksService],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Task Lifecycle & Prerequisite Dependencies', () => {
    it('should create task and transition through status lifecycle', async () => {
      const task = await service.createTask(
        {
          title: 'Deploy API Gateway',
          description: 'Deploy ingress controller',
          assigneeId,
          priority: 'high',
        },
        creatorId,
        tenantId,
      );

      expect(task.id).toMatch(/^task_/);
      expect(task.status).toBe('pending');

      const inProgress = await service.updateTaskStatus(
        task.id,
        { status: 'in_progress' },
        assigneeId,
        tenantId,
      );
      expect(inProgress.status).toBe('in_progress');

      const completed = await service.updateTaskStatus(
        task.id,
        { status: 'completed' },
        assigneeId,
        tenantId,
      );
      expect(completed.status).toBe('completed');
      expect(completed.completedAt).toBeDefined();
    });

    it('should prevent completing task if prerequisite dependency is unfinished', async () => {
      const prereqTask = await service.createTask(
        { title: 'Provision Database' },
        creatorId,
        tenantId,
      );

      const dependentTask = await service.createTask(
        {
          title: 'Run Migrations',
          dependencyTaskIds: [prereqTask.id],
        },
        creatorId,
        tenantId,
      );

      // Attempting to complete dependentTask while prereq is pending must fail
      await expect(
        service.updateTaskStatus(
          dependentTask.id,
          { status: 'completed' },
          assigneeId,
          tenantId,
        ),
      ).rejects.toThrow(BadRequestException);

      // Complete prereq first
      await service.updateTaskStatus(
        prereqTask.id,
        { status: 'completed' },
        assigneeId,
        tenantId,
      );

      // Now dependentTask can complete successfully
      const completed = await service.updateTaskStatus(
        dependentTask.id,
        { status: 'completed' },
        assigneeId,
        tenantId,
      );
      expect(completed.status).toBe('completed');
    });
  });

  describe('Approval Workflows', () => {
    it('should submit approval and permit decision by designated approver', async () => {
      const approval = await service.createApprovalRequest(
        {
          title: 'Budget Increase Request',
          approverId: 'usr_cfo01',
        },
        creatorId,
        tenantId,
      );

      expect(approval.id).toMatch(/^appr_/);
      expect(approval.decision).toBe('pending');

      // Approver approves
      const decided = await service.decideApproval(
        approval.id,
        { decision: 'approved', comment: 'Approved for Q4' },
        'usr_cfo01',
        tenantId,
      );

      expect(decided.decision).toBe('approved');
      expect(decided.decidedAt).toBeDefined();
    });

    it('should reject decision attempt by unauthorized non-approver', async () => {
      const approval = await service.createApprovalRequest(
        {
          title: 'Server Purchase',
          approverId: 'usr_director01',
        },
        creatorId,
        tenantId,
      );

      // Impostor attempts to approve
      await expect(
        service.decideApproval(
          approval.id,
          { decision: 'approved' },
          'usr_impostor99',
          tenantId,
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
