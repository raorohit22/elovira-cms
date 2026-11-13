/**
 * Kanban Feature Mock Dataset & Seed Data Service
 *
 * Pre-populates the 4 standard Kanban triage columns (`New`, `Inprogress`, `On-hold`, `Completed`)
 * with realistic clinical and project tasks, assignee avatars, progress fractions, and budget allocations.
 *
 * @module features/kanban/services/kanbanData
 */

import type { KanbanTask, KanbanStatus, KanbanColumnConfig } from "../types/kanban";

import avatar01 from "@/assets/img/profiles/avatar-01.jpg";
import avatar02 from "@/assets/img/profiles/avatar-02.jpg";
import avatar03 from "@/assets/img/profiles/avatar-03.jpg";
import avatar04 from "@/assets/img/profiles/avatar-04.jpg";
import avatar05 from "@/assets/img/profiles/avatar-05.jpg";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar07 from "@/assets/img/profiles/avatar-07.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar09 from "@/assets/img/profiles/avatar-09.jpg";
import avatar10 from "@/assets/img/profiles/avatar-10.jpg";

/** Column display config matching kanban-view reference */
export const KANBAN_COLUMNS: KanbanColumnConfig[] = [
  { status: "New", dotColor: "bg-amber-500", dotBg: "bg-amber-100 dark:bg-amber-950/40", count: 2 },
  { status: "Inprogress", dotColor: "bg-primary", dotBg: "bg-blue-100 dark:bg-blue-950/40", count: 13 },
  { status: "On-hold", dotColor: "bg-rose-500", dotBg: "bg-rose-100 dark:bg-rose-950/40", count: 4 },
  { status: "Completed", dotColor: "bg-emerald-500", dotBg: "bg-emerald-100 dark:bg-emerald-950/40", count: 3 },
];

/** Reusable avatar paths for assignee stacks */
export const AVATAR_MAP: Record<string, string> = {
  "avatar-01": avatar01,
  "avatar-02": avatar02,
  "avatar-03": avatar03,
  "avatar-04": avatar04,
  "avatar-05": avatar05,
  "avatar-06": avatar06,
  "avatar-07": avatar07,
  "avatar-08": avatar08,
  "avatar-09": avatar09,
  "avatar-10": avatar10,
};

/** Mock tasks matching kanban-view.html reference */
export const INITIAL_TASKS: Record<KanbanStatus, KanbanTask[]> = {
  New: [
    {
      id: "task-1",
      title: "Doccure",
      priority: "Low",
      budget: "$24,000",
      tasksCompleted: 12,
      tasksTotal: 15,
      dueDate: "15 Apr",
      assignees: ["avatar-10", "avatar-08", "avatar-07", "avatar-02", "avatar-03"],
      comments: 0,
      attachments: 0,
    },
    {
      id: "task-2",
      title: "Dreams Tour",
      priority: "High",
      budget: "$24,000",
      tasksCompleted: 12,
      tasksTotal: 15,
      dueDate: "15 Apr",
      assignees: ["avatar-07", "avatar-09", "avatar-01", "avatar-02", "avatar-03"],
      comments: 0,
      attachments: 0,
    },
  ],
  Inprogress: [
    {
      id: "task-3",
      title: "Dreams Gigs",
      priority: "High",
      budget: "$24,000",
      tasksCompleted: 12,
      tasksTotal: 15,
      dueDate: "15 Apr",
      assignees: ["avatar-04", "avatar-05", "avatar-06", "avatar-01"],
      comments: 0,
      attachments: 0,
    },
    {
      id: "task-4",
      title: "Dreams Rent",
      priority: "Medium",
      budget: "$24,000",
      tasksCompleted: 12,
      tasksTotal: 15,
      dueDate: "15 Apr",
      assignees: ["avatar-02", "avatar-03", "avatar-07", "avatar-08"],
      comments: 0,
      attachments: 0,
    },
  ],
  "On-hold": [
    {
      id: "task-5",
      title: "Dreams Sports",
      priority: "Low",
      budget: "$24,000",
      tasksCompleted: 12,
      tasksTotal: 15,
      dueDate: "15 Apr",
      assignees: ["avatar-01", "avatar-09", "avatar-10", "avatar-04", "avatar-05"],
      comments: 0,
      attachments: 0,
    },
    {
      id: "task-6",
      title: "Dreams Estate",
      priority: "Low",
      budget: "$24,000",
      tasksCompleted: 12,
      tasksTotal: 15,
      dueDate: "15 Apr",
      assignees: ["avatar-06", "avatar-07", "avatar-08", "avatar-02"],
      comments: 0,
      attachments: 0,
    },
  ],
  Completed: [
    {
      id: "task-7",
      title: "Dreams CRM",
      priority: "Medium",
      budget: "$18,000",
      tasksCompleted: 15,
      tasksTotal: 15,
      dueDate: "10 Apr",
      assignees: ["avatar-01", "avatar-03", "avatar-05"],
      comments: 0,
      attachments: 0,
    },
    {
      id: "task-8",
      title: "Dreams LMS",
      priority: "Low",
      budget: "$30,000",
      tasksCompleted: 20,
      tasksTotal: 20,
      dueDate: "08 Apr",
      assignees: ["avatar-02", "avatar-04", "avatar-06", "avatar-08"],
      comments: 0,
      attachments: 0,
    },
    {
      id: "task-9",
      title: "Dreams POS",
      priority: "High",
      budget: "$22,000",
      tasksCompleted: 10,
      tasksTotal: 10,
      dueDate: "05 Apr",
      assignees: ["avatar-07", "avatar-09", "avatar-10"],
      comments: 0,
      attachments: 0,
    },
  ],
};
