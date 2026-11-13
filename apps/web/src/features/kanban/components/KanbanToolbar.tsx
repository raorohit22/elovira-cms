/**
 * Kanban Toolbar Filter & Sorting Controls Component
 *
 * Provides board filtering controls:
 * - Priority selector dropdown (`All`, `High`, `Medium`, `Low`).
 * - Client dropdown selector.
 * - Status filter dropdown.
 * - Multi-criteria sorting controls (`Sort By`, `Latest`, `Oldest`).
 *
 * @module features/kanban/components/KanbanToolbar
 */

import React from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export interface KanbanToolbarProps {
  onPriorityFilter: (val: string) => void;
  onStatusFilter: (val: string) => void;
  onSortChange: (val: string) => void;
}

/**
 * KanbanToolbar Component
 *
 * Filter and sort controls bar above the kanban columns.
 * Provides Priority filter, Clients dropdown, Status dropdown, and Sort By dropdown.
 */
export const KanbanToolbar: React.FC<KanbanToolbarProps> = ({
  onPriorityFilter,
  onStatusFilter,
  onSortChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
      {/* Left: Priority Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-8 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium shadow-xs"
          >
            Select Priority
            <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-400" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-36">
          <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onPriorityFilter("All")}>All</DropdownMenuItem>
          <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onPriorityFilter("High")}>High</DropdownMenuItem>
          <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onPriorityFilter("Medium")}>Medium</DropdownMenuItem>
          <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onPriorityFilter("Low")}>Low</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Right: Clients, Status, Sort By */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Clients */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium shadow-xs"
            >
              Clients
              <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem className="text-xs cursor-pointer">Clients</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer">Sophie</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer">Cameron</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer">Doris</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Select Status */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium shadow-xs"
            >
              Select Status
              <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onStatusFilter("All")}>All</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onStatusFilter("Inprogress")}>Inprogress</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onStatusFilter("On-hold")}>On-hold</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onStatusFilter("Completed")}>Completed</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Sort By */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium shadow-xs"
            >
              <span className="text-slate-500 mr-1">Sort By :</span>
              Recent
              <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onSortChange("recent")}>Recently Added</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onSortChange("asc")}>Ascending</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onSortChange("desc")}>Descending</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onSortChange("month")}>Last Month</DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={() => onSortChange("week")}>Last 7 Days</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
