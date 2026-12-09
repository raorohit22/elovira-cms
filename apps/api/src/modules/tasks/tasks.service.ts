/**
 * @fileoverview Task & Approval Management Service (Module 9)
 * @module modules/tasks/tasks.service
 * @description
 * High-performance enterprise task orchestration and multi-level approval service.
 * Supports task assignment, status lifecycle (pending -> in_progress -> completed/cancelled),
 * prerequisite task dependencies, and governance approval workflows.
 *
 * @enterprise-standard MNC Enterprise Task Execution & Compliance Approvals Standard
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  TaskRecord,
  ApprovalRequestRecord,
  TaskStatus,
} from './tasks.types';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskStatusDto } from './dtos/update-task-status.dto';
import { CreateApprovalRequestDto } from './dtos/create-approval.dto';
import { DecideApprovalDto } from './dtos/decide-approval.dto';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // In-memory data stores partitioned by tenant
  private readonly tasksStore = new Map<string, TaskRecord>();
  private readonly approvalsStore = new Map<string, ApprovalRequestRecord>();

  // ==========================================
  // 1. TASK MANAGEMENT
  // ==========================================

  /**
   * Creates a new operational task with optional dependencies and deadline.
   *
   * @param dto - Task specifications.
   * @param creatorId - User ID creating the task.
   * @param tenantId - Owning tenant partition identifier.
   * @returns Newly created TaskRecord.
   */
  async createTask(
    dto: CreateTaskDto,
    creatorId: string,
    tenantId: string,
  ): Promise<TaskRecord> {
    const taskId = `task_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const task: TaskRecord = {
      id: taskId,
      title: dto.title.trim(),
      description: dto.description?.trim(),
      assigneeId: dto.assigneeId,
      creatorId,
      status: 'pending',
      priority: dto.priority || 'normal',
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      dependencyTaskIds: dto.dependencyTaskIds || [],
      tenantId,
      createdAt: now,
      updatedAt: now,
    };

    this.tasksStore.set(taskId, task);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tasks (id, title, description, status, priority, assignee_id, due_date, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO UPDATE
           SET title = EXCLUDED.title, description = EXCLUDED.description, status = EXCLUDED.status, priority = EXCLUDED.priority, updated_at = EXCLUDED.updated_at`,
          [task.id, task.title, task.description || null, task.status, task.priority, task.assigneeId || null, task.dueDate || null, tenantId, task.createdAt, task.updatedAt],
          tenantId,
        );
        for (const depId of task.dependencyTaskIds) {
          await this.dbService.query(
            `INSERT INTO task_dependencies (task_id, depends_on_task_id, tenant_id, created_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT DO NOTHING`,
            [task.id, depId, tenantId, task.createdAt],
            tenantId,
          ).catch(() => {});
        }
      } catch (err) {
        this.logger.warn(`[TasksService] DB write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[Tasks] Created task '${task.title}' (ID: ${taskId}, Tenant: ${tenantId})`);
    return task;
  }

  /**
   * Retrieves a task by identifier, asserting tenant ownership.
   */
  async getTask(taskId: string, tenantId: string): Promise<TaskRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT * FROM tasks WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
        [tenantId, taskId],
        tenantId,
      );
      if (res.rows[0]) return this.mapDbTask(res.rows[0]);
      throw new NotFoundException(`Task '${taskId}' not found in tenant '${tenantId}'`);
    }
    const task = this.tasksStore.get(taskId);
    if (!task || task.tenantId !== tenantId) {
      throw new NotFoundException(`Task '${taskId}' not found in tenant '${tenantId}'`);
    }
    return task;
  }

  /**
   * Updates task status, verifying that prerequisite dependency tasks are completed.
   */
  async updateTaskStatus(
    taskId: string,
    dto: UpdateTaskStatusDto,
    actorId: string,
    tenantId: string,
  ): Promise<TaskRecord> {
    const task = await this.getTask(taskId, tenantId);

    // Dependency check: Cannot mark completed if prerequisites are unfinished
    if (dto.status === 'completed' && task.dependencyTaskIds.length > 0) {
      for (const depId of task.dependencyTaskIds) {
        const dep = this.dbService?.getPool?.() ? await this.getTask(depId, tenantId).catch(() => null) : this.tasksStore.get(depId);
        if (dep && dep.status !== 'completed') {
          throw new BadRequestException(
            `Cannot complete task '${taskId}': Prerequisite task '${dep.title}' (${depId}) is not yet completed.`,
          );
        }
      }
    }

    const now = new Date();
    task.status = dto.status;
    task.updatedAt = now;
    if (dto.status === 'completed') {
      task.completedAt = now;
    }

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `UPDATE tasks SET status = $1, is_completed = $2, updated_at = $3 WHERE tenant_id = $4 AND id = $5`,
        [dto.status, dto.status === 'completed', now, tenantId, taskId],
        tenantId,
      );
    } else {
      this.tasksStore.set(taskId, task);
    }
    this.logger.log(`[Tasks] Task '${taskId}' transitioned to '${dto.status}' by '${actorId}'`);
    return task;
  }

  /**
   * Reassigns a task to a different user.
   */
  async assignTask(
    taskId: string,
    newAssigneeId: string,
    tenantId: string,
  ): Promise<TaskRecord> {
    const task = await this.getTask(taskId, tenantId);
    task.assigneeId = newAssigneeId;
    task.updatedAt = new Date();
    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `UPDATE tasks SET assignee_id = $1, updated_at = $2 WHERE tenant_id = $3 AND id = $4`,
        [newAssigneeId, task.updatedAt, tenantId, taskId],
        tenantId,
      );
    } else {
      this.tasksStore.set(taskId, task);
    }

    this.logger.log(`[Tasks] Task '${taskId}' reassigned to '${newAssigneeId}'`);
    return task;
  }

  /**
   * Lists tasks filtered by tenant, optional assignee, and optional status.
   */
  async listTasks(
    tenantId: string,
    filters?: { assigneeId?: string; status?: TaskStatus },
  ): Promise<TaskRecord[]> {
    if (this.dbService?.getPool?.()) {
      const params: unknown[] = [tenantId];
      let sql = `SELECT * FROM tasks WHERE tenant_id = $1`;
      if (filters?.assigneeId) {
        sql += ` AND assignee_id = $${params.length + 1}`;
        params.push(filters.assigneeId);
      }
      if (filters?.status) {
        sql += ` AND status = $${params.length + 1}`;
        params.push(filters.status);
      }
      sql += ` ORDER BY created_at DESC`;
      const res = await this.dbService.query<Record<string, unknown>>(sql, params, tenantId);
      return res.rows.map((r) => this.mapDbTask(r));
    }
    return Array.from(this.tasksStore.values()).filter((t) => {
      if (t.tenantId !== tenantId) return false;
      if (filters?.assigneeId && t.assigneeId !== filters.assigneeId) return false;
      if (filters?.status && t.status !== filters.status) return false;
      return true;
    });
  }

  private mapDbTask(r: Record<string, unknown>): TaskRecord {
    return {
      id: String(r.id),
      title: String(r.title),
      description: r.description ? String(r.description) : undefined,
      assigneeId: r.assignee_id ? String(r.assignee_id) : undefined,
      creatorId: 'system',
      status: String(r.status || 'pending') as TaskStatus,
      priority: (String(r.priority || 'normal') as TaskRecord['priority']),
      dueDate: r.due_date ? new Date(String(r.due_date)) : undefined,
      dependencyTaskIds: [],
      tenantId: String(r.tenant_id),
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    };
  }

  // ==========================================
  // 2. APPROVAL WORKFLOW MANAGEMENT
  // ==========================================

  /**
   * Creates a formal approval request for sign-off.
   */
  async createApprovalRequest(
    dto: CreateApprovalRequestDto,
    requesterId: string,
    tenantId: string,
  ): Promise<ApprovalRequestRecord> {
    const approvalId = `appr_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const approval: ApprovalRequestRecord = {
      id: approvalId,
      title: dto.title.trim(),
      description: dto.description?.trim(),
      requesterId,
      approverId: dto.approverId,
      entityType: dto.entityType,
      entityId: dto.entityId,
      decision: 'pending',
      tenantId,
      createdAt: now,
    };

    this.approvalsStore.set(approvalId, approval);
    this.logger.log(`[Approvals] Request '${approvalId}' submitted to approver '${dto.approverId}'`);
    return approval;
  }

  /**
   * Evaluates and records an approval decision (approved, rejected, escalated).
   */
  async decideApproval(
    approvalId: string,
    dto: DecideApprovalDto,
    actorId: string,
    tenantId: string,
  ): Promise<ApprovalRequestRecord> {
    const approval = this.approvalsStore.get(approvalId);
    if (!approval || approval.tenantId !== tenantId) {
      throw new NotFoundException(`Approval request '${approvalId}' not found in tenant '${tenantId}'`);
    }

    if (approval.decision !== 'pending') {
      throw new BadRequestException(`Approval '${approvalId}' has already been decided (${approval.decision})`);
    }

    // Security check: Only designated approver can decide
    if (approval.approverId !== actorId) {
      throw new ForbiddenException(`Only the designated approver '${approval.approverId}' can decide this request`);
    }

    approval.decision = dto.decision;
    approval.decisionComment = dto.comment;
    approval.decidedAt = new Date();
    this.approvalsStore.set(approvalId, approval);

    this.logger.log(`[Approvals] Request '${approvalId}' decided as '${dto.decision}' by '${actorId}'`);
    return approval;
  }

  /**
   * Retrieves an approval request by identifier.
   */
  async getApproval(approvalId: string, tenantId: string): Promise<ApprovalRequestRecord> {
    const approval = this.approvalsStore.get(approvalId);
    if (!approval || approval.tenantId !== tenantId) {
      throw new NotFoundException(`Approval request '${approvalId}' not found in tenant '${tenantId}'`);
    }
    return approval;
  }

  /**
   * Lists approval requests for a tenant, optionally filtered by approver.
   */
  async listApprovals(
    tenantId: string,
    approverId?: string,
  ): Promise<ApprovalRequestRecord[]> {
    return Array.from(this.approvalsStore.values()).filter((a) => {
      if (a.tenantId !== tenantId) return false;
      if (approverId && a.approverId !== approverId) return false;
      return true;
    });
  }
}
