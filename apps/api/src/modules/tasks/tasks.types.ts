/**
 * @fileoverview Task & Approval Management Types (Module 9)
 * @module modules/tasks/tasks.types
 * @description
 * Defines domain-neutral data contracts for operational tasks, multi-level approvals,
 * delegation, priority scheduling, and execution tracking.
 *
 * @enterprise-standard MNC Enterprise Task Execution & Compliance Approvals Standard
 */

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';

/**
 * Core Task entity representing a unit of assigned operational work.
 */
export interface TaskRecord {
  id: string;
  title: string;
  description?: string;
  assigneeId?: string;
  creatorId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  parentTaskId?: string;
  dependencyTaskIds: string[];
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export type ApprovalDecision = 'pending' | 'approved' | 'rejected' | 'escalated';

/**
 * Formal Approval Request requiring stakeholder sign-off before proceeding.
 */
export interface ApprovalRequestRecord {
  id: string;
  title: string;
  description?: string;
  requesterId: string;
  approverId: string;
  entityType?: string;
  entityId?: string;
  decision: ApprovalDecision;
  decisionComment?: string;
  tenantId: string;
  createdAt: Date;
  decidedAt?: Date;
}
