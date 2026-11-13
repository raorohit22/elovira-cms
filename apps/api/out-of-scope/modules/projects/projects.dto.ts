/**
 * @fileoverview Data Transfer Objects for Projects, Tasks & Timesheets
 * @module modules/projects/projects.dto
 */

import { ProjectType, ProjectStatus, ProjectPriority, TaskStatus, TaskDependencyType } from './projects.types';

export interface CreateProjectDto {
  projectCode: string;
  projectName: string;
  customerId?: string;
  projectType?: ProjectType;
  priority?: ProjectPriority;
  startDate: string;
  expectedEndDate?: string;
  estimatedCost?: number;
  totalBudget?: number;
  billingRate?: number;
}

export interface CreateTaskDto {
  projectId: string;
  parentTaskId?: string;
  taskName: string;
  description?: string;
  priority?: string;
  isMilestone?: boolean;
  expectedDurationDays?: number;
}

export interface AddTaskDependencyDto {
  predecessorTaskId: string;
  successorTaskId: string;
  dependencyType?: TaskDependencyType;
}

export interface CreateActivityTypeDto {
  activityName: string;
  standardCostingRate: number;
  standardBillingRate: number;
}

export interface TimesheetEntryItemDto {
  activityTypeId: string;
  taskId?: string;
  fromTime: string;
  toTime: string;
  hours: number;
  billingRate?: number;
  costingRate?: number;
  isBillable?: boolean;
}

export interface SubmitTimesheetDto {
  timesheetCode: string;
  employeeId: string;
  projectId: string;
  startDate: string;
  endDate: string;
  entries: TimesheetEntryItemDto[];
}

export interface BillTimesheetDto {
  salesOrderId?: string;
}
