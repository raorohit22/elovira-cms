/**
 * Clinical Todo & Task Management Domain Contracts
 *
 * Defines entities, priority classifications, completion statuses,
 * assignee profiles, sort options, and filter criteria for clinical checklists.
 *
 * @module features/todo/types
 */

/**
 * Task urgency tier:
 * - `High`: Immediate patient care task or high-priority order.
 * - `Medium`: Regular shift operational task.
 * - `Low`: Routine maintenance or administrative filing.
 */
export type TodoPriority = "High" | "Medium" | "Low";

/**
 * Workflow execution status:
 * - `Completed`: Finalized task.
 * - `Pending`: Awaiting initiation.
 * - `Onhold`: Paused pending supplies or physician authorization.
 * - `Inprogress`: Actively under execution.
 */
export type TodoStatus = "Completed" | "Pending" | "Onhold" | "Inprogress";

/**
 * Functional taxonomy tag attached to checklist items.
 */
export type TodoTag =
  | "Internal"
  | "Projects"
  | "Meetings"
  | "Reminder"
  | "Research"
  | "Social";

export const TODO_TAGS: readonly string[] = [
  "All Tags",
  "Internal",
  "Projects",
  "Meetings",
  "Reminder",
  "Research",
  "Social",
];

/**
 * Staff assignee profile assigned to a clinical task.
 */
export interface TodoAssignee {
  /** Unique staff identifier */
  id: string;
  /** Full staff display name */
  name: string;
  /** Relative asset URL for staff avatar */
  avatar: string;
}

/**
 * Core clinical task / todo entity.
 */
export interface TodoItem {
  /** Unique immutable identifier */
  id: string;
  /** Primary headline title of the task */
  title: string;
  /** Optional detailed checklist instruction */
  description?: string;
  /** Urgency priority classification */
  priority: TodoPriority;
  /** Current workflow execution status */
  status: TodoStatus;
  /** List of domain tags */
  tags: TodoTag[];
  /** Assigned staff members responsible for completion */
  assignees: TodoAssignee[];
  /** Due deadline date string */
  dueDate: string;
  /** Creation timestamp string */
  createdDate: string;
  /** Starred / bookmark flag for rapid access */
  isStarred?: boolean;
  /** Direct completion boolean flag */
  isCompleted?: boolean;
  /** Progress percentage completion (0 - 100) */
  progress?: number;
}

/**
 * Sorting criteria for checklist items.
 */
export type TodoSortOption =
  | "recent"
  | "ascending"
  | "descending"
  | "last_month"
  | "last_7_days";

/**
 * View presentation toggle between table data grid and priority accordion view.
 */
export type TodoViewMode = "grid" | "list";

/**
 * Active filter state criteria.
 */
export interface TodoFilterState {
  /** Filter by specific tag or 'all' */
  tag: string;
  /** Filter by due date window */
  dueDate: string;
  /** Free-text search filter matching title and description */
  searchQuery: string;
  /** Sorting mode */
  sortBy: TodoSortOption;
}
