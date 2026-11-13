/**
 * Kanban Status Column Container Component
 *
 * Renders a triage column container:
 * - Header with status dot indicator, status label, padded item counter badge (`02`, `13`).
 * - Column management context menu.
 * - Scrollable list of `KanbanCard` items.
 * - Inline "New Project" action button.
 *
 * @module features/kanban/components/KanbanColumn
 */

import React from "react";
import { Plus, MoreVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { KanbanCard } from "./KanbanCard";
import type { KanbanTask, KanbanColumnConfig } from "../types/kanban";

export interface KanbanColumnProps {
  config: KanbanColumnConfig;
  tasks: KanbanTask[];
  onDeleteTask: (id: string) => void;
  onAddTask: () => void;
}

/**
 * KanbanColumn Component
 *
 * Single status column with header (dot, label, count, menu),
 * scrollable card list, and "New Project" CTA at bottom.
 */
export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  config,
  tasks,
  onDeleteTask,
  onAddTask,
}) => {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-sm p-2.5 min-w-[280px] w-full flex flex-col">
      {/* Column Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs p-3 mb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Status dot */}
            <span className={`w-5 h-5 rounded-full ${config.dotBg} flex items-center justify-center`}>
              <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />
            </span>
            <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {config.status}
            </h6>
            <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold px-2 py-0.5 rounded-full">
              {String(tasks.length).padStart(2, "0")}
            </span>
          </div>

          {/* Column Actions Dropdown */}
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
              <DropdownMenuItem className="text-xs cursor-pointer text-rose-600 focus:text-rose-600">
                <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Scrollable Cards Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0 max-h-[500px]">
        {tasks.map((task) => (
          <KanbanCard key={task.id} task={task} onDelete={onDeleteTask} />
        ))}
      </div>

      {/* New Project Button */}
      <div className="pt-2">
        <Button
          className="w-full bg-teal-500 hover:bg-teal-600 text-white font-medium text-sm"
          onClick={onAddTask}
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New Project
        </Button>
      </div>
    </div>
  );
};
