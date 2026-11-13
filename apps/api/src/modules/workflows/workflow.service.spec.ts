import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { AuthenticatedUser } from '../../common/types/auth.types';

describe('WorkflowService (Declarative State Machine Engine)', () => {
  let service: WorkflowService;

  beforeEach(() => {
    service = new WorkflowService();
  });

  const memberUser: AuthenticatedUser = {
    id: 'usr_member',
    email: 'member@test.com',
    tenantId: 'tenant_1',
    roles: ['role_member'],
    permissions: ['workflows:transition'],
  };

  const managerUser: AuthenticatedUser = {
    id: 'usr_manager',
    email: 'manager@test.com',
    tenantId: 'tenant_1',
    roles: ['role_manager'],
    permissions: ['workflows:transition'],
  };

  it('should create a valid workflow definition', async () => {
    const wf = await service.createWorkflow(
      {
        name: 'Invoice Approval',
        targetEntityType: 'Invoice',
        states: ['Draft', 'Pending', 'Approved', 'Rejected'],
        initialState: 'Draft',
        transitions: [
          {
            fromState: 'Draft',
            toState: 'Pending',
            action: 'submit',
            allowedRoles: ['role_member', 'role_manager'],
          },
          {
            fromState: 'Pending',
            toState: 'Approved',
            action: 'approve',
            allowedRoles: ['role_manager'],
          },
        ],
      },
      'tenant_1',
    );

    expect(wf.id).toBeDefined();
    expect(wf.name).toBe('Invoice Approval');
  });

  it('should reject workflow if initialState is not declared in states list', async () => {
    await expect(
      service.createWorkflow(
        {
          name: 'Invalid Workflow',
          targetEntityType: 'Task',
          states: ['StateA', 'StateB'],
          initialState: 'UnknownState',
          transitions: [],
        },
        'tenant_1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('should execute authorized state transition and record audit history', async () => {
    const wf = await service.createWorkflow(
      {
        name: 'Expense Flow',
        targetEntityType: 'Expense',
        states: ['Draft', 'Pending', 'Approved'],
        initialState: 'Draft',
        transitions: [
          {
            fromState: 'Draft',
            toState: 'Pending',
            action: 'submit',
            allowedRoles: ['role_member'],
          },
          {
            fromState: 'Pending',
            toState: 'Approved',
            action: 'approve',
            allowedRoles: ['role_manager'],
          },
        ],
      },
      'tenant_1',
    );

    // Step 1: Member submits Draft -> Pending
    const step1 = await service.executeTransition(
      wf.id,
      {
        recordId: 'exp_100',
        currentState: 'Draft',
        action: 'submit',
        comment: 'Ready for review',
      },
      memberUser,
    );

    expect(step1.newStatus).toBe('Pending');
    expect(step1.receipt.action).toBe('submit');
    expect(step1.receipt.actorId).toBe(memberUser.id);

    // Step 2: Member tries to approve -> should be rejected with ForbiddenException (requires role_manager)
    await expect(
      service.executeTransition(
        wf.id,
        {
          recordId: 'exp_100',
          currentState: 'Pending',
          action: 'approve',
        },
        memberUser,
      ),
    ).rejects.toThrow(ForbiddenException);

    // Step 3: Manager approves -> should succeed
    const step2 = await service.executeTransition(
      wf.id,
      {
        recordId: 'exp_100',
        currentState: 'Pending',
        action: 'approve',
      },
      managerUser,
    );

    expect(step2.newStatus).toBe('Approved');

    // Verify audit history trail
    const history = await service.getRecordHistory('exp_100');
    expect(history.length).toBe(2);
    expect(history[0].toState).toBe('Approved');
    expect(history[1].toState).toBe('Pending');
  });

  it('should reject invalid actions from current state', async () => {
    const wf = await service.createWorkflow(
      {
        name: 'Simple Flow',
        targetEntityType: 'Lead',
        states: ['New', 'Contacted'],
        initialState: 'New',
        transitions: [
          {
            fromState: 'New',
            toState: 'Contacted',
            action: 'contact',
            allowedRoles: ['role_member'],
          },
        ],
      },
      'tenant_1',
    );

    await expect(
      service.executeTransition(
        wf.id,
        {
          recordId: 'lead_1',
          currentState: 'New',
          action: 'close_deal', // Invalid action
        },
        memberUser,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
