/**
 * Clinical Todo Filter Toolbar Component
 *
 * Space-saving action bar providing:
 * - Expandable live search text input.
 * - Category taxonomy tag filter dropdown (`All Tags`, `Internal`, `Projects`, etc.).
 * - Multi-criteria sort dropdown (`Recent`, `Ascending`, `Descending`, `Last 7 Days`).
 * - Export and Import data action shortcuts.
 *
 * @module features/todo/components/TodoFilterToolbar
 */

import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  ListFilter,
  ArrowUpDown,
  Upload,
  Download,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { AVAILABLE_TAGS } from "../services/todoData";
import type { TodoSortOption } from "../types/todo";
import { cn } from "@/lib/utils";

export interface TodoFilterToolbarProps {
  stats: {
    total: number;
    pending: number;
    completed: number;
  };
  selectedTag: string;
  onTagChange: (tag: string) => void;
  selectedSort: TodoSortOption;
  onSortChange: (sort: TodoSortOption) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  dueDate?: string;
  onDueDateChange?: (date: string) => void;
}

/**
 * TodoFilterToolbar Component
 *
 * Space-saving toolbar matching applications/contacts and DataTableToolbar patterns.
 * Employs compact icon buttons with data-title tooltips to maximize screen estate
 * and integrates live statistics badges seamlessly into the header.
 */
export const TodoFilterToolbar: React.FC<TodoFilterToolbarProps> = ({
  stats,
  selectedTag,
  onTagChange,
  onSortChange,
  searchQuery,
  onSearchChange,
}) => {
  const [isSearchExpanded, setIsSearchExpanded] = useState(Boolean(searchQuery));
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchExpanded) {
      searchInputRef.current?.focus();
    }
  }, [isSearchExpanded]);

  return (
    <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      {/* Left side: Table Name + Statistics Pills with Tooltips */}
      <div className="flex flex-1 items-center space-x-2">
        <h2 className="text-[20px] font-semibold tracking-tight text-slate-800 dark:text-slate-200 m-0">
          Todo
        </h2>
        <div className="flex items-center gap-1.5 ml-2">
          <span
            className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-medium px-2 py-0.5 rounded-full"
            data-title="Total Tasks"
          >
            Total: {stats.total}
          </span>
          <span
            className="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-xs font-medium px-2 py-0.5 rounded-full"
            data-title="Pending Tasks"
          >
            Pending: {stats.pending}
          </span>
          <span
            className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-xs font-medium px-2 py-0.5 rounded-full"
            data-title="Completed Tasks"
          >
            Done: {stats.completed}
          </span>
        </div>
      </div>

      {/* Right side: Compact Icon Actions matching applications/contacts */}
      <div className="flex items-center gap-2">
        {/* Expandable Search */}
        <div className="flex items-center relative">
          <div
            className={cn(
              "relative flex items-center transition-all duration-300 ease-in-out overflow-hidden",
              isSearchExpanded ? "w-[150px] lg:w-[250px] opacity-100" : "w-0 opacity-0"
            )}
          >
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-3.5 h-3.5 text-slate-400" />
            </span>
            <Input
              ref={searchInputRef}
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-8 w-full pl-8 pr-3 text-xs bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 focus-visible:ring-0 focus-visible:ring-primary shadow-none transition-colors"
              onBlur={() => {
                if (!searchQuery) setIsSearchExpanded(false);
              }}
            />
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn(
              "absolute right-0 h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-opacity duration-200",
              isSearchExpanded ? "invisible opacity-0" : "visible opacity-100"
            )}
            onClick={() => setIsSearchExpanded(true)}
            data-title="Search"
          >
            <Search className="h-4 w-4 shrink-0" />
          </Button>
        </div>

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

        {/* Filter Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              data-title="Filter"
            >
              <ListFilter className="h-4 w-4" />
              {selectedTag !== "All Tags" && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-900" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-44 shadow-xs border-slate-200 dark:border-slate-800"
          >
            <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Filter by Tag
            </div>
            {AVAILABLE_TAGS.map((tag) => (
              <DropdownMenuItem
                key={tag}
                onClick={() => onTagChange(tag)}
                className={cn(
                  "cursor-pointer text-xs",
                  selectedTag === tag && "font-medium text-primary bg-primary/5"
                )}
              >
                {tag}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Sort Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              data-title="Sort"
            >
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-40 shadow-xs border-slate-200 dark:border-slate-800"
          >
            <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Sort Tasks
            </div>
            <DropdownMenuItem
              onClick={() => onSortChange("recent")}
              className="cursor-pointer text-xs"
            >
              Recently Added
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onSortChange("ascending")}
              className="cursor-pointer text-xs"
            >
              Ascending
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onSortChange("descending")}
              className="cursor-pointer text-xs"
            >
              Descending
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onSortChange("last_month")}
              className="cursor-pointer text-xs"
            >
              Last Month
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onSortChange("last_7_days")}
              className="cursor-pointer text-xs"
            >
              Last 7 Days
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

        {/* Import / Export */}
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          data-title="Import"
        >
          <Upload className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          data-title="Export"
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
