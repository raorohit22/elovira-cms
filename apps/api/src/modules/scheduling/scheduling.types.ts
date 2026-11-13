/**
 * @fileoverview Scheduling & Time Management Types (Module 19)
 * @module modules/scheduling/scheduling.types
 * @description
 * Defines data structures and contracts for cron task schedules, recurring jobs,
 * business hours calendars, holiday exceptions, and execution histories.
 *
 * @enterprise-standard MNC Enterprise Job Scheduling & Timezone Coordination Standard
 */

export type ScheduleExecutionStatus = 'success' | 'failure';

/**
 * Scheduled recurring or delayed job definition.
 */
export interface ScheduledTaskRecord {
  id: string;
  name: string;
  cronExpression: string; // e.g. '0 0 * * *' (Daily at midnight)
  targetService: string;
  action: string;
  payload?: Record<string, unknown>;
  timezone: string;
  isActive: boolean;
  lastRunAt?: Date;
  nextRunAt?: Date;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Audit log of an individual scheduled task execution run.
 */
export interface ScheduleExecutionRecord {
  id: string;
  taskId: string;
  status: ScheduleExecutionStatus;
  durationMs: number;
  output?: string;
  executedAt: Date;
}

/**
 * Business Calendar specifying operational days, working hours, and holiday blackouts.
 */
export interface BusinessCalendarRecord {
  id: string;
  name: string;
  businessDays: number[]; // 1 = Monday ... 5 = Friday
  startTime: string; // '09:00'
  endTime: string; // '17:00'
  holidays: string[]; // ['2026-12-25', '2026-01-01']
  tenantId: string;
  updatedAt: Date;
}
