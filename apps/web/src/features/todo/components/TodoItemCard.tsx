/**
 * Clinical Todo Item Presentation Card Component
 *
 * Renders an individual checklist item inside the priority accordion:
 * - Drag handle indicator.
 * - Inline completion checkbox with strikethrough styling and status synchronization.
 * - Star bookmark toggle.
 * - Tag badge with curated color tokens.
 * - Assignee avatar stack via `AvatarGroup`.
 * - Due date display with calendar icon.
 * - Row context menu (View details, Edit item, Delete).
 *
 * @module features/todo/components/TodoItemCard
 */

import React from "react";
import {
  GripVertical,
  Star,
  Calendar,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AvatarGroup } from "@/components/common/AvatarGroup";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { TodoItem, TodoTag } from "../types/todo";
import { cn } from "@/lib/utils";

export interface TodoItemCardProps {
  todo: TodoItem;
  onToggleComplete: (id: string) => void;
  onToggleStar: (id: string) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (todo: TodoItem) => void;
  onView: (todo: TodoItem) => void;
}

const TAG_COLOR_CLASSES: Record<TodoTag, string> = {
  Projects:
    "bg-emerald-500 hover:bg-emerald-600 text-white border-0 font-medium",
  Internal: "bg-rose-500 hover:bg-rose-600 text-white border-0 font-medium",
  Reminder: "bg-sky-500 hover:bg-sky-600 text-white border-0 font-medium",
  Meetings: "bg-amber-500 hover:bg-amber-600 text-white border-0 font-medium",
  Research: "bg-purple-500 hover:bg-purple-600 text-white border-0 font-medium",
  Social: "bg-indigo-500 hover:bg-indigo-600 text-white border-0 font-medium",
};

/**
 * TodoItemCard Component
 *
 * Presentation card for an individual todo item inside the priority accordion.
 * Supports completion toggle with strike-through text, starring, tag coloring,
 * stacked avatar list, and action menu.
 */
export const TodoItemCard: React.FC<TodoItemCardProps> = ({
  todo,
  onToggleComplete,
  onToggleStar,
  onEdit,
  onDelete,
  onView,
}) => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-sm bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors p-3 mb-2.5 shadow-2xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left Section: Drag, Checkbox, Star, Title, Due Date */}
        <div className="flex items-center flex-wrap gap-2.5 min-w-0 flex-1">
          {/* Drag Handle Icon */}
          <span className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-grab shrink-0">
            <GripVertical className="w-4 h-4" />
          </span>

          {/* Completion Checkbox */}
          <Checkbox
            checked={todo.isCompleted}
            onCheckedChange={() => onToggleComplete(todo.id)}
            aria-label={`Mark "${todo.title}" as ${
              todo.isCompleted ? "incomplete" : "complete"
            }`}
            className="border-slate-300 dark:border-slate-700 data-[state=checked]:bg-primary data-[state=checked]:border-primary shrink-0"
          />

          {/* Star Favorite Button */}
          <button
            type="button"
            onClick={() => onToggleStar(todo.id)}
            className="text-slate-300 hover:text-amber-400 dark:text-slate-600 dark:hover:text-amber-400 transition-colors shrink-0"
            aria-label={todo.isStarred ? "Unstar todo" : "Star todo"}
          >
            <Star
              className={cn(
                "w-4 h-4 transition-colors",
                todo.isStarred
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-400"
              )}
            />
          </button>

          {/* Todo Title with Strike-through */}
          <div className="min-w-0 pr-2">
            <h4
              onClick={() => onView(todo)}
              className={cn(
                "text-[14px] font-medium m-0 truncate cursor-pointer hover:text-primary transition-colors",
                todo.isCompleted
                  ? "line-through text-slate-400 dark:text-slate-500"
                  : "text-slate-900 dark:text-white"
              )}
              title={todo.title}
            >
              {todo.title}
            </h4>
          </div>

          {/* Due Date Badge */}
          {todo.dueDate && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-sky-50 text-sky-600 border border-sky-100 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20 shrink-0">
              <Calendar className="w-3 h-3" />
              {todo.dueDate}
            </span>
          )}
        </div>

        {/* Right Section: Tags, Status, Assignees, Action Menu */}
        <div className="flex items-center justify-between lg:justify-end flex-wrap gap-2.5 shrink-0 pl-7 lg:pl-0">
          {/* Tags */}
          <div className="flex items-center gap-1.5">
            {todo.tags.map((tag) => (
              <Badge
                key={tag}
                className={cn(
                  "text-[11px] px-2 py-0.5 rounded font-normal shadow-none",
                  TAG_COLOR_CLASSES[tag] || "bg-slate-600 text-white"
                )}
              >
                {tag}
              </Badge>
            ))}
          </div>

          {/* Status Badge */}
          <StatusBadge status={todo.status} />

          {/* Assignees Stacked Group */}
          <div className="flex items-center gap-2">
            <AvatarGroup avatars={todo.assignees} max={3} size="sm" />

            {/* Action Dropdown Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label="Todo actions"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem
                  onClick={() => onEdit(todo)}
                  className="cursor-pointer text-xs sm:text-sm"
                >
                  <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(todo)}
                  className="cursor-pointer text-xs sm:text-sm text-rose-600 focus:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                  Delete
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onView(todo)}
                  className="cursor-pointer text-xs sm:text-sm"
                >
                  <Eye className="w-3.5 h-3.5 mr-2 text-slate-500" />
                  View
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
};
