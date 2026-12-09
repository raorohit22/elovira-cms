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
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
  Input,
} from "@elovira/ui";

export interface KanbanHeaderProps {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  teamMembers?: Array<{ id: string; name: string; avatar?: string }>;
}

export const KanbanHeader: React.FC<KanbanHeaderProps> = ({
  totalTasks,
  pendingTasks,
  completedTasks,
  searchQuery,
  onSearchChange,
  teamMembers = [],
}) => {
  const visibleMembers = teamMembers.slice(0, 3);
  const remaining = Math.max(0, teamMembers.length - visibleMembers.length);

  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 flex-wrap">
      <h6 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Kanban View
      </h6>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex -space-x-2 mr-1">
          {visibleMembers.map((m) => (
            <Avatar
              key={m.id}
              className="w-8 h-8 border-2 border-white dark:border-slate-900"
            >
              {m.avatar && <AvatarImage src={m.avatar} alt={m.name} />}
              <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-semibold">
                {m.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          ))}
          {remaining > 0 && (
            <span className="w-8 h-8 rounded-full bg-primary text-white text-[11px] font-semibold flex items-center justify-center border-2 border-white dark:border-slate-900">
              {remaining}+
            </span>
          )}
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
