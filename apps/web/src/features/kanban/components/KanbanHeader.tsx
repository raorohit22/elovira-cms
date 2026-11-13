/**
 * Kanban View Header & Stats Bar Component
 *
 * Displays top-level board overview metrics:
 * - Clinical team avatar roster with excess counter (`1+`).
 * - Aggregate counts: Total Projects, Pending Projects, Completed Projects.
 * - Live project search input with Lucide search icon.
 *
 * @module features/kanban/components/KanbanHeader
 */

import React from "react";
import { Search } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { AVATAR_MAP } from "../services/kanbanData";

export interface KanbanHeaderProps {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

/** Header avatars shown in the stats bar */
const HEADER_AVATARS = ["avatar-02", "avatar-03", "avatar-06"];

/**
 * KanbanHeader Component
 *
 * Card header bar matching kanban-view.html reference.
 * Shows title, team avatar stack, task stats, and project search input.
 */
export const KanbanHeader: React.FC<KanbanHeaderProps> = ({
  totalTasks,
  pendingTasks,
  completedTasks,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 flex-wrap">
      {/* Left: Title */}
      <h6 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Kanban View
      </h6>

      {/* Right: Avatars + Stats + Search */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Avatar Stack */}
        <div className="flex -space-x-2 mr-1">
          {HEADER_AVATARS.map((key) => (
            <Avatar
              key={key}
              className="w-8 h-8 border-2 border-white dark:border-slate-900"
            >
              <AvatarImage src={AVATAR_MAP[key]} alt={key} />
              <AvatarFallback className="text-[10px]">
                {key.slice(-2)}
              </AvatarFallback>
            </Avatar>
          ))}
          <span className="w-8 h-8 rounded-full bg-primary text-white text-[11px] font-semibold flex items-center justify-center border-2 border-white dark:border-slate-900">
            1+
          </span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-0 text-sm text-slate-600 dark:text-slate-400">
          <span className="pr-2.5 mr-2.5 border-r border-slate-200 dark:border-slate-700">
            Total Task : <span className="font-semibold text-slate-900 dark:text-slate-100">{totalTasks}</span>
          </span>
          <span className="pr-2.5 mr-2.5 border-r border-slate-200 dark:border-slate-700">
            Pending : <span className="font-semibold text-slate-900 dark:text-slate-100">{pendingTasks}</span>
          </span>
          <span>
            Completed : <span className="font-semibold text-slate-900 dark:text-slate-100">{completedTasks}</span>
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search Project"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8 h-8 w-44 text-xs border-slate-200 dark:border-slate-700"
          />
        </div>
      </div>
    </div>
  );
};
