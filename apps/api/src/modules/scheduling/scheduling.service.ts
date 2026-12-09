/**
 * @fileoverview Scheduling & Time Management Service (Module 19)
 * @module modules/scheduling/scheduling.service
 * @description
 * Implements business calendar rules, recurring cron schedule definitions,
 * execution auditing, and working-hours calculations. Ensures robust timezone-aware
 * execution contracts across multi-tenant boundaries.
 *
 * @enterprise-standard MNC Enterprise Scheduling & SLA Calculation Engine
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  ScheduledTaskRecord,
  ScheduleExecutionRecord,
  BusinessCalendarRecord,
  ScheduleExecutionStatus,
} from './scheduling.types';
import { RegisterTaskDto } from './dtos/register-task.dto';
import { ConfigureCalendarDto } from './dtos/configure-calendar.dto';

@Injectable()
export class SchedulingService {
  private readonly logger = new Logger(SchedulingService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // In-memory tenant-isolated stores
  private readonly tasks = new Map<string, ScheduledTaskRecord[]>();
  private readonly executions = new Map<string, ScheduleExecutionRecord[]>();
  private readonly calendars = new Map<string, BusinessCalendarRecord>();

  /**
   * Registers a new scheduled task definition under the caller's tenant scope.
   *
   * @param tenantId - The authenticated tenant domain scope.
   * @param dto - Validated task configuration payload.
   * @returns Persisted task record.
   */
  async registerTask(tenantId: string, dto: RegisterTaskDto): Promise<ScheduledTaskRecord> {
    const task: ScheduledTaskRecord = {
      id: `task_${crypto.randomBytes(8).toString('hex')}`,
      name: dto.name,
      cronExpression: dto.cronExpression,
      targetService: dto.targetService,
      action: dto.action,
      payload: dto.payload,
      timezone: dto.timezone || 'UTC',
      isActive: dto.isActive !== undefined ? dto.isActive : true,
      tenantId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const tenantTasks = this.tasks.get(tenantId) || [];
    tenantTasks.push(task);
    this.tasks.set(tenantId, tenantTasks);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO scheduled_tasks (id, name, cron_expression, target_service, action, payload, timezone, is_active, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, is_active = EXCLUDED.is_active, updated_at = EXCLUDED.updated_at`,
          [task.id, task.name, task.cronExpression, task.targetService, task.action, JSON.stringify(task.payload || {}), task.timezone, task.isActive, tenantId, task.createdAt, task.updatedAt],
          tenantId
        );
      } catch (err) {
        this.logger.warn(`[SchedulingService] DB task insert error: ${(err as Error).message}`);
      }
    }

    this.logger.log(`[SchedulingService] Registered task '${task.name}' (${task.id}) for tenant: ${tenantId}`);
    return task;
  }

  /**
   * Retrieves all scheduled tasks registered for a tenant.
   *
   * @param tenantId - The requesting tenant ID.
   * @returns Array of scheduled task definitions.
   */
  async listTasks(tenantId: string): Promise<ScheduledTaskRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT * FROM scheduled_tasks WHERE tenant_id = $1 ORDER BY created_at DESC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        cronExpression: String(r.cron_expression),
        targetService: String(r.target_service),
        action: String(r.action),
        payload: (r.payload as Record<string, unknown>) || {},
        timezone: String(r.timezone || 'UTC'),
        isActive: Boolean(r.is_active),
        lastRunAt: r.last_run_at ? new Date(String(r.last_run_at)) : undefined,
        nextRunAt: r.next_run_at ? new Date(String(r.next_run_at)) : undefined,
        tenantId: String(r.tenant_id),
        createdAt: new Date(String(r.created_at)),
        updatedAt: new Date(String(r.updated_at)),
      }));
    }
    return this.tasks.get(tenantId) || [];
  }

  /**
   * Toggles active state of a scheduled task.
   *
   * @param tenantId - Tenant scope.
   * @param taskId - Unique identifier of the task.
   * @param isActive - New activation status.
   * @returns Updated task record.
   * @throws NotFoundException if task does not exist under tenant.
   */
  async toggleTask(tenantId: string, taskId: string, isActive: boolean): Promise<ScheduledTaskRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `UPDATE scheduled_tasks SET is_active = $1, updated_at = NOW() WHERE tenant_id = $2 AND id = $3 RETURNING *`,
        [isActive, tenantId, taskId],
        tenantId,
      );
      if (res.rows[0]) {
        const r = res.rows[0];
        return {
          id: String(r.id),
          name: String(r.name),
          cronExpression: String(r.cron_expression),
          targetService: String(r.target_service),
          action: String(r.action),
          payload: (r.payload as Record<string, unknown>) || {},
          timezone: String(r.timezone || 'UTC'),
          isActive: Boolean(r.is_active),
          lastRunAt: r.last_run_at ? new Date(String(r.last_run_at)) : undefined,
          nextRunAt: r.next_run_at ? new Date(String(r.next_run_at)) : undefined,
          tenantId: String(r.tenant_id),
          createdAt: new Date(String(r.created_at)),
          updatedAt: new Date(String(r.updated_at)),
        };
      }
      throw new NotFoundException(`Scheduled task '${taskId}' not found for tenant '${tenantId}'`);
    }

    const tenantTasks = this.tasks.get(tenantId) || [];
    const task = tenantTasks.find((t) => t.id === taskId);

    if (!task) {
      throw new NotFoundException(`Scheduled task '${taskId}' not found for tenant '${tenantId}'`);
    }

    task.isActive = isActive;
    task.updatedAt = new Date();
    this.logger.log(`[SchedulingService] Toggled task ${taskId} isActive to ${isActive} for tenant: ${tenantId}`);
    return task;
  }

  /**
   * Audits an individual execution run of a scheduled task.
   *
   * @param tenantId - Tenant scope.
   * @param taskId - Task identifier.
   * @param status - Execution status ('success' | 'failure').
   * @param durationMs - Execution duration in milliseconds.
   * @param output - Optional execution summary/error message.
   * @returns Created execution record.
   */
  async recordExecution(
    tenantId: string,
    taskId: string,
    status: ScheduleExecutionStatus,
    durationMs: number,
    output?: string,
  ): Promise<ScheduleExecutionRecord> {
    const execution: ScheduleExecutionRecord = {
      id: `exec_${crypto.randomBytes(8).toString('hex')}`,
      taskId,
      status,
      durationMs,
      output,
      executedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      const taskRes = await this.dbService.query<{ id: string }>(
        `SELECT id FROM scheduled_tasks WHERE tenant_id = $1 AND id = $2`,
        [tenantId, taskId],
        tenantId,
      );
      if (taskRes.rows.length === 0) {
        throw new NotFoundException(`Scheduled task '${taskId}' not found for tenant '${tenantId}'`);
      }
      await this.dbService.query(
        `UPDATE scheduled_tasks SET last_run_at = $1, updated_at = NOW() WHERE tenant_id = $2 AND id = $3`,
        [execution.executedAt, tenantId, taskId],
        tenantId,
      );
      await this.dbService.query(
        `INSERT INTO scheduled_task_executions (id, task_id, status, duration_ms, output, tenant_id, executed_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [execution.id, taskId, status, durationMs, output || '', tenantId, execution.executedAt],
        tenantId,
      );
      return execution;
    }

    const tenantTasks = this.tasks.get(tenantId) || [];
    const task = tenantTasks.find((t) => t.id === taskId);

    if (!task) {
      throw new NotFoundException(`Scheduled task '${taskId}' not found for tenant '${tenantId}'`);
    }

    task.lastRunAt = execution.executedAt;
    task.updatedAt = new Date();

    const taskExecs = this.executions.get(taskId) || [];
    taskExecs.push(execution);
    this.executions.set(taskId, taskExecs);

    this.logger.log(`[SchedulingService] Audited execution for task ${taskId}: status=${status}, duration=${durationMs}ms`);
    return execution;
  }

  /**
   * Retrieves execution run history for a given task.
   *
   * @param tenantId - Tenant scope.
   * @param taskId - Target task identifier.
   * @returns Array of past execution records.
   */
  async getExecutionHistory(tenantId: string, taskId: string): Promise<ScheduleExecutionRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT * FROM scheduled_task_executions WHERE tenant_id = $1 AND task_id = $2 ORDER BY executed_at DESC LIMIT 50`,
        [tenantId, taskId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        taskId: String(r.task_id),
        status: String(r.status) as ScheduleExecutionStatus,
        durationMs: Number(r.duration_ms || 0),
        output: r.output ? String(r.output) : undefined,
        executedAt: new Date(String(r.executed_at)),
      }));
    }
    const tenantTasks = this.tasks.get(tenantId) || [];
    const task = tenantTasks.find((t) => t.id === taskId);

    if (!task) {
      throw new NotFoundException(`Scheduled task '${taskId}' not found for tenant '${tenantId}'`);
    }

    return this.executions.get(taskId) || [];
  }

  /**
   * Configures operational business calendar hours and public holidays for a tenant.
   *
   * @param tenantId - Tenant domain.
   * @param dto - Calendar configuration parameters.
   * @returns Saved business calendar record.
   */
  async configureCalendar(tenantId: string, dto: ConfigureCalendarDto): Promise<BusinessCalendarRecord> {
    const calendar: BusinessCalendarRecord = {
      id: `cal_${crypto.randomBytes(8).toString('hex')}`,
      name: dto.name,
      businessDays: dto.businessDays,
      startTime: dto.startTime,
      endTime: dto.endTime,
      holidays: dto.holidays,
      tenantId,
      updatedAt: new Date(),
    };

    this.calendars.set(tenantId, calendar);
    this.logger.log(`[SchedulingService] Configured business calendar '${calendar.name}' for tenant: ${tenantId}`);
    return calendar;
  }

  /**
   * Gets the active business calendar for a tenant.
   *
   * @param tenantId - Target tenant ID.
   * @returns Active calendar or null if not yet defined.
   */
  async getCalendar(tenantId: string): Promise<BusinessCalendarRecord | null> {
    return this.calendars.get(tenantId) || null;
  }

  /**
   * Checks whether a specific timestamp falls within working business hours.
   *
   * @param tenantId - Tenant scope.
   * @param targetDate - Date/time to evaluate.
   * @returns Object indicating status and reason.
   */
  async isBusinessTime(
    tenantId: string,
    targetDate: Date,
  ): Promise<{ isBusinessTime: boolean; reason?: string }> {
    const calendar = this.calendars.get(tenantId);
    if (!calendar) {
      // Default to 24/7 availability if no calendar restriction defined
      return { isBusinessTime: true, reason: 'No business calendar configured; defaulting to always-open' };
    }

    const dayOfWeek = targetDate.getUTCDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
    if (!calendar.businessDays.includes(dayOfWeek)) {
      return { isBusinessTime: false, reason: `Day of week (${dayOfWeek}) is not an active business day` };
    }

    const dateStr = targetDate.toISOString().slice(0, 10);
    if (calendar.holidays.includes(dateStr)) {
      return { isBusinessTime: false, reason: `Date ${dateStr} is designated as an operational holiday` };
    }

    const [startH, startM] = calendar.startTime.split(':').map(Number);
    const [endH, endM] = calendar.endTime.split(':').map(Number);

    const currentMinuteOfDay = targetDate.getUTCHours() * 60 + targetDate.getUTCMinutes();
    const startMinute = startH * 60 + startM;
    const endMinute = endH * 60 + endM;

    if (currentMinuteOfDay < startMinute || currentMinuteOfDay >= endMinute) {
      return {
        isBusinessTime: false,
        reason: `Current time outside operational shift hours (${calendar.startTime} - ${calendar.endTime})`,
      };
    }

    return { isBusinessTime: true };
  }
}
