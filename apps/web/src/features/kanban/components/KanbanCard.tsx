/**
 * Kanban Task Card Presentation Component
 *
 * Renders an individual clinical triage / task card:
 * - Color-coded priority pill indicator with circular dot.
 * - Context menu offering destructive task removal.
 * - Project title, task fraction (`tasksCompleted`/`tasksTotal`), budget, and due date.
 * - Assignee avatar stack with overflow counter badge (`+N`).
 * - Discussion comment and document attachment count indicators.
 *
 * @module features/kanban/components/KanbanCard
 */

import React from "react";
import { MoreVertical, MessageCircle, Paperclip, Trash2 } from "lucide-react";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@elovira/ui";
import type { KanbanTask, KanbanPriority } from "../types/kanban";

export interface KanbanCardProps {
  task: KanbanTask;
  onDelete: (id: string) => void;
}

/** Priority badge color mapping */
const PRIORITY_STYLES: Record<KanbanPriority, string> = {
  Low: "bg-emerald-500 text-white",
  Medium: "bg-amber-500 text-white",
  High: "bg-rose-500 text-white",
};

/**
 * KanbanCard Component
 *
 * Individual project/task card within a kanban column.
 * Displays priority badge, project name, budget/tasks/due stats,
 * assignee avatar stack, and comment/attachment icons.
 */
export const KanbanCard: React.FC<KanbanCardProps> = ({ task, onDelete }) => {
  const maxVisible = 4;
  const visibleAvatars = task.assignees.slice(0, maxVisible);
  const extraCount = task.assignees.length - maxVisible;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-3.5 mb-2 shadow-xs hover:shadow-xs transition-shadow">
      {/* Priority Badge & Actions */}
      <div className="flex items-center justify-between mb-3">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-semibold ${PRIORITY_STYLES[task.priority]}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
          {task.priority}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xxs"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <DropdownMenuItem
              className="text-xs cursor-pointer text-rose-600 focus:text-rose-600"
              onClick={() => onDelete(task.id)}
            >
              <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Project Name with icon */}
      <div className="flex items-center gap-2 mb-3">
        <span className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
          ↗
        </span>
        <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
          {task.title}
        </h6>
      </div>

      {/* Stats: Budget | Tasks | Due on */}
      <div className="flex items-center gap-0 border-b border-slate-100 dark:border-slate-800 pb-3 mb-3">
        <div className="pr-2.5 mr-2.5 border-r border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mb-0.5">
            Budget
          </span>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0">
            {task.budget}
          </p>
        </div>
        <div className="pr-2.5 mr-2.5 border-r border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mb-0.5">
            Tasks
          </span>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0">
            {task.tasksCompleted}/{task.tasksTotal}
          </p>
        </div>
        <div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mb-0.5">
            Due on
          </span>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0">
            {task.dueDate}
          </p>
        </div>
      </div>

      {/* Footer: Avatar Stack & Icons */}
      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {visibleAvatars.map((entry, idx) => {
            const label = String(entry || "ST").slice(0, 2).toUpperCase();
            return (
              <Avatar
                key={`${entry}-${idx}`}
                className="w-7 h-7 border-2 border-white dark:border-slate-900"
              >
                {entry?.startsWith("http") || entry?.startsWith("/") ? (
                  <AvatarImage src={entry} alt={label} />
                ) : null}
                <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-semibold">
                  {label}
                </AvatarFallback>
              </Avatar>
            );
          })}
          {extraCount > 0 && (
            <span className="w-7 h-7 rounded-full bg-primary text-white text-[10px] font-semibold flex items-center justify-center border-2 border-white dark:border-slate-900">
              {extraCount}+
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-slate-400">
          <MessageCircle className="w-4 h-4" />
          <Paperclip className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};
