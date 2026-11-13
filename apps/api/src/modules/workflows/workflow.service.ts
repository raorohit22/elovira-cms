import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { v4 as uuidv4 } from 'uuid';
import { CreateWorkflowDefinitionDto, WorkflowTransitionRuleDto } from './dtos/create-workflow.dto';
import { ExecuteTransitionDto } from './dtos/execute-transition.dto';
import { AuthenticatedUser } from '../../common/types/auth.types';

export interface WorkflowDefinitionRecord {
  id: string;
  name: string;
  targetEntityType: string;
  states: string[];
  initialState: string;
  transitions: WorkflowTransitionRuleDto[];
  tenantId: string;
  createdAt: Date;
}

export interface TransitionHistoryRecord {
  id: string;
  workflowId: string;
  recordId: string;
  fromState: string;
  toState: string;
  action: string;
  actorId: string;
  comment?: string;
  executedAt: Date;
}

/**
 * Enterprise Workflow & State Machine Engine.
 *
 * Implements a generic, domain-neutral finite state machine (FSM) inspired by Frappe's
 * Workflow engine. Allows administrators to define valid states, allowed transitions, and
 * role-based transition authorization without writing custom application logic.
 *
 * @enterprise-standard MNC Core Architecture Pattern - Declarative State Machine Engine
 */
@Injectable()
export class WorkflowService {
  private readonly logger = new Logger(WorkflowService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}
  private readonly workflows = new Map<string, WorkflowDefinitionRecord>();
  private readonly history: TransitionHistoryRecord[] = [];

  /**
   * Registers a new workflow state machine definition for a target entity type.
   *
   * @param dto Workflow states and allowed transitions
   * @param tenantId The owning tenant identifier
   * @returns WorkflowDefinitionRecord
   * @throws BadRequestException If initial state is not in the declared states list
   */
  async createWorkflow(
    dto: CreateWorkflowDefinitionDto,
    tenantId: string,
  ): Promise<WorkflowDefinitionRecord> {
    if (!dto.states.includes(dto.initialState)) {
      throw new BadRequestException(
        `Initial state '${dto.initialState}' must be included in the declared states list: [${dto.states.join(', ')}]`,
      );
    }

    const workflowId = `wf_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const record: WorkflowDefinitionRecord = {
      id: workflowId,
      name: dto.name,
      targetEntityType: dto.targetEntityType,
      states: dto.states,
      initialState: dto.initialState,
      transitions: dto.transitions,
      tenantId,
      createdAt: new Date(),
    };

    this.workflows.set(workflowId, record);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO workflows (id, name, entity_type, initial_state, states, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [record.id, record.name, record.targetEntityType, record.initialState, record.states, tenantId, record.createdAt, new Date()],
          tenantId,
        );
        for (const t of record.transitions) {
          const txId = `wtx_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
          await this.dbService.query(
            `INSERT INTO workflow_transitions (id, workflow_id, from_state, to_state, action, required_roles, tenant_id, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT (id) DO NOTHING`,
            [txId, record.id, t.fromState, t.toState, t.action, t.allowedRoles, tenantId, record.createdAt],
            tenantId,
          );
        }
      } catch (err) {
        this.logger.warn(`[WorkflowService] DB write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`Created workflow '${dto.name}' (ID: ${workflowId}) for entity type '${dto.targetEntityType}'`);
    return record;
  }

  /**
   * Validates and executes a state transition on a document instance.
   * Strictly evaluates whether the transition is permitted from the current state,
   * and verifies that the actor holds at least one of the allowed roles.
   *
   * @param workflowId The workflow state machine ID
   * @param dto Target record ID, current state, and requested action
   * @param actor The authenticated user executing the action
   * @returns The updated state and execution receipt
   * @throws NotFoundException If workflow is not found
   * @throws BadRequestException If transition rule is not defined for current state and action
   * @throws ForbiddenException If actor lacks the required role for this transition
   */
  async executeTransition(
    workflowId: string,
    dto: ExecuteTransitionDto,
    actor: AuthenticatedUser,
  ): Promise<{ newStatus: string; receipt: TransitionHistoryRecord }> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new NotFoundException(`Workflow definition '${workflowId}' not found`);
    }

    // 1. Locate matching transition rule
    const matchingRule = workflow.transitions.find(
      (t) => t.fromState === dto.currentState && t.action === dto.action,
    );

    if (!matchingRule) {
      throw new BadRequestException(
        `Invalid transition: Action '${dto.action}' is not permitted from state '${dto.currentState}'`,
      );
    }

    // 2. Evaluate Role Authorization
    const userRoles = new Set(actor.roles);
    const isAuthorized =
      actor.isSuperAdmin ||
      matchingRule.allowedRoles.some((role) => userRoles.has(role));

    if (!isAuthorized) {
      this.logger.warn(
        `Unauthorized state transition attempted by User ${actor.id}: Action '${dto.action}' requires roles [${matchingRule.allowedRoles.join(', ')}]`,
      );
      throw new ForbiddenException(
        `Access denied: You do not have the required role to execute '${dto.action}' on this document`,
      );
    }

    // 3. Record transition audit receipt
    const historyEntry: TransitionHistoryRecord = {
      id: `wftx_${uuidv4().replace(/-/g, '').slice(0, 16)}`,
      workflowId,
      recordId: dto.recordId,
      fromState: dto.currentState,
      toState: matchingRule.toState,
      action: dto.action,
      actorId: actor.id,
      comment: dto.comment,
      executedAt: new Date(),
    };

    this.history.unshift(historyEntry);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO workflow_histories (id, workflow_id, record_id, action, from_state, to_state, user_id, tenant_id, transitioned_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [historyEntry.id, historyEntry.workflowId, historyEntry.recordId, historyEntry.fromState, historyEntry.toState, historyEntry.action, historyEntry.actorId, workflow.tenantId || 'system', historyEntry.executedAt],
          workflow.tenantId || 'system',
        );
      } catch (err) {
        this.logger.warn(`[WorkflowService] DB history write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(
      `[Workflow:${workflow.name}] Record ${dto.recordId} transitioned '${dto.currentState}' -> '${matchingRule.toState}' via '${dto.action}' by User ${actor.id}`,
    );

    return {
      newStatus: matchingRule.toState,
      receipt: historyEntry,
    };
  }

  /**
   * Retrieves full transition audit history for a specific record.
   *
   * @param recordId The document identifier
   * @returns Array of historical transitions ordered by timestamp
   */
  async getRecordHistory(recordId: string): Promise<TransitionHistoryRecord[]> {
    return this.history.filter((h) => h.recordId === recordId);
  }
}
