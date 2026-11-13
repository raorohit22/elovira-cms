/**
 * Priority Tier Accordion Container Component
 *
 * Collapsible section grouping tasks by priority (High, Medium, Low):
 * - Animated toggle chevron and priority color marker.
 * - Dynamic count badge displaying number of tasks residing in tier.
 * - Smooth expansion and collapse of child `TodoItemCard` instances.
 *
 * @module features/todo/components/TodoPriorityAccordion
 */

import React from "react";
import { ChevronDown, ChevronRight, Square, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TodoItemCard } from "./TodoItemCard";
import type { TodoItem, TodoPriority } from "../types/todo";
import { cn } from "@/lib/utils";

export interface TodoPriorityAccordionProps {
  priority: TodoPriority;
  todos: TodoItem[];
  isOpen: boolean;
  onToggle: () => void;
  onToggleComplete: (id: string) => void;
  onToggleStar: (id: string) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (todo: TodoItem) => void;
  onView: (todo: TodoItem) => void;
}

const PRIORITY_CONFIG: Record<
  TodoPriority,
  {
    iconColor: string;
    label: string;
  }
> = {
  High: {
    iconColor: "text-purple-500 fill-purple-500/20",
    label: "High",
  },
  Medium: {
    iconColor: "text-amber-500 fill-amber-500/20",
    label: "Medium",
  },
  Low: {
    iconColor: "text-emerald-500 fill-emerald-500/20",
    label: "Low",
  },
};

/**
 * TodoPriorityAccordion Component
 *
 * Collapsible section for a specific priority tier (High, Medium, Low)
 * matching the accordion structure from todo.html.
 */
export const TodoPriorityAccordion: React.FC<TodoPriorityAccordionProps> = ({
  priority,
  todos,
  isOpen,
  onToggle,
  onToggleComplete,
  onToggleStar,
  onEdit,
  onDelete,
  onView,
}) => {
  const config = PRIORITY_CONFIG[priority];

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 pb-3 mb-4 last:border-b-0">
      {/* Accordion Header Row */}
      <div className="flex items-center justify-between gap-3 mb-3">
        {/* Toggle trigger + Priority Title + Count Pill */}
        <div
          onClick={onToggle}
          className="flex items-center gap-2 cursor-pointer select-none group"
        >
          <span className="text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">
            {isOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </span>

          <div className="flex items-center gap-2">
            <Square
              className={cn("w-4 h-4 rounded-sm", config.iconColor)}
              strokeWidth={2.5}
            />
            <h5 className="text-[16px] font-semibold text-slate-900 dark:text-white m-0">
              {config.label}
            </h5>
            <Badge
              variant="outline"
              className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-0 rounded-full px-2 py-0 text-xs font-medium"
            >
              {todos.length < 10 ? `0${todos.length}` : todos.length}
            </Badge>
          </div>
        </div>

        {/* Right side: See All Button */}
        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="h-8 px-2.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            See All
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </div>
      </div>

      {/* Accordion Items List */}
      {isOpen && (
        <div className="pt-1 transition-all">
          {todos.length === 0 ? (
            <div className="text-center py-6 text-sm text-slate-400 dark:text-slate-500 italic bg-slate-50/50 dark:bg-slate-900/30 rounded-sm border border-dashed border-slate-200 dark:border-slate-800">
              No {priority.toLowerCase()} priority tasks found.
            </div>
          ) : (
            todos.map((item) => (
              <TodoItemCard
                key={item.id}
                todo={item}
                onToggleComplete={onToggleComplete}
                onToggleStar={onToggleStar}
                onEdit={onEdit}
                onDelete={onDelete}
                onView={onView}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};
