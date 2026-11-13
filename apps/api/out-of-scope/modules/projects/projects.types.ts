/**
 * @fileoverview Domain Types & Interfaces for Project Management, WBS & Timesheet Billing
 * @module modules/projects/projects.types
 */

export type ProjectType = 'CLIENT' | 'INTERNAL';
export type ProjectStatus = 'DRAFT' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
export type ProjectPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'OPEN' | 'WORKING' | 'PENDING_REVIEW' | 'COMPLETED' | 'CANCELLED';
export type TaskDependencyType = 'FINISH_TO_START' | 'START_TO_START';
export type TimesheetStatus = 'DRAFT' | 'SUBMITTED' | 'BILLED' | 'CANCELLED';

export interface ProjectRecord {
  id: string;
  tenantId: string;
  projectCode: string;
  projectName: string;
  customerId?: string | null;
  projectType: ProjectType;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: Date;
  expectedEndDate?: Date | null;
  actualEndDate?: Date | null;
  estimatedCost: number;
  totalBudget: number;
  actualLaborCost: number;
  actualMaterialCost: number;
  billingRate: number;
  percentComplete: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskRecord {
  id: string;
  tenantId: string;
  projectId: string;
  parentTaskId?: string | null;
  taskName: string;
  description?: string | null;
  priority: string;
  status: TaskStatus;
  isMilestone: boolean;
  expectedDurationDays: number;
  progressPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskDependencyRecord {
  id: string;
  tenantId: string;
  predecessorTaskId: string;
  successorTaskId: string;
  dependencyType: TaskDependencyType;
  createdAt: Date;
}

export interface ActivityTypeRecord {
  id: string;
  tenantId: string;
  activityName: string;
  standardCostingRate: number;
  standardBillingRate: number;
  createdAt: Date;
}

export interface TimesheetEntryRecord {
  id: string;
  tenantId: string;
  timesheetId: string;
  activityTypeId: string;
  taskId?: string | null;
  fromTime: Date;
  toTime: Date;
  hours: number;
  billingRate: number;
  costingRate: number;
  isBillable: boolean;
  createdAt: Date;
}

export interface TimesheetRecord {
  id: string;
  tenantId: string;
  timesheetCode: string;
  employeeId: string;
  projectId: string;
  startDate: Date;
  endDate: Date;
  status: TimesheetStatus;
  totalBillableHours: number;
  totalNonBillableHours: number;
  totalBillableAmount: number;
  totalCostingAmount: number;
  salesInvoiceId?: string | null;
  entries: TimesheetEntryRecord[];
  createdAt: Date;
  updatedAt: Date;
}
