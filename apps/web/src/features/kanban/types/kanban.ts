/**
 * Kanban Domain Model & Data Contracts
 *
 * Defines the core types and interfaces for the clinical Kanban triage board.
 * Supports task progress tracking, assignees, deadline alerts, and column definitions.
 *
 * @module features/kanban/types
 */

/**
 * Task priority classification governing card badge colors and triage urgency:
 * - `High`: Urgent clinical requirement or critical path task.
 * - `Medium`: Standard clinical operational execution queue.
 * - `Low`: Non-urgent housekeeping or routine maintenance.
 */
export type KanbanPriority = "Low" | "Medium" | "High";

/**
 * Triage workflow stages representing discrete column buckets on the Kanban board:
 * - `New`: Newly created or incoming triage task.
 * - `Inprogress`: Actively under execution by assigned clinical personnel.
 * - `On-hold`: Temporarily paused awaiting external review, test results, or approvals.
 * - `Completed`: Successfully finalized task ready for archiving.
 */
export type KanbanStatus = "New" | "Inprogress" | "On-hold" | "Completed";

/**
 * Individual task or clinical project record presented as a card on the Kanban board.
 */
export interface KanbanTask {
  /** Unique immutable task identifier */
  id: string;
  /** Primary descriptive task headline */
  title: string;
  /** Urgency priority classification */
  priority: KanbanPriority;
  /** Allocated budget or monetary resource cap (e.g. "$500") */
  budget: string;
  /** Completed subtasks count for progress calculation */
  tasksCompleted: number;
  /** Total subtasks count defining 100% completion threshold */
  tasksTotal: number;
  /** Deadline formatted display string (e.g., "15 Dec 2026") */
  dueDate: string;
  /** List of profile avatar image asset paths representing assigned team members */
  assignees: string[];
  /** Total count of discussion comments posted on the task */
  comments: number;
  /** Total count of media or document attachments linked to the task */
  attachments: number;
}

/**
 * Presentation configuration for an individual Kanban column bucket.
 */
export interface KanbanColumnConfig {
  /** Status column identifier matching `KanbanStatus` */
  status: KanbanStatus;
  /** CSS color value or utility class for the indicator dot */
  dotColor: string;
  /** CSS background color value or class for the dot container */
  dotBg: string;
  /** Current aggregate count of tasks residing in this column */
  count: number;
}
