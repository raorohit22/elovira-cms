/**
 * Clinical Todo Headless Data Table Component
 *
 * Implements a TanStack Table grid for checklist tasks:
 * - Multi-select checkboxes for batch operations.
 * - Interactive inline completion checkboxes with visual strikethrough updates.
 * - Star bookmarking toggle.
 * - Sortable columns for Task Title, Due Date, and Priority.
 * - Assignee avatar stacks and status badges.
 * - Row context actions: View details, Edit task, Delete.
 *
 * @module features/todo/components/TodoTableView
 */

import React, { useState, useMemo } from "react";
import {
  createColumnHelper,
  type SortingState,
  type ColumnFiltersState,
  stockFeatures,
} from "@/components/ui/data-table";
import {
  Star,
  Square,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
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
import type { TodoItem } from "../types/todo";
import { cn } from "@/lib/utils";

export interface TodoTableViewProps {
  todos: TodoItem[];
  onToggleComplete: (id: string) => void;
  onToggleStar: (id: string) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (todo: TodoItem) => void;
  onView: (todo: TodoItem) => void;
  stats?: {
    total: number;
    pending: number;
    completed: number;
  };
}

const PRIORITY_COLOR = {
  High: "text-purple-500 fill-purple-500/20",
  Medium: "text-amber-500 fill-amber-500/20",
  Low: "text-emerald-500 fill-emerald-500/20",
};

/**
 * TodoTableView Component
 *
 * Enterprise-grade table view matching applications/contacts architecture.
 * Integrates DataTable with DataTableToolbar (compact icon buttons with data-title tooltips)
 * and DataTableColumnHeader (three-dot menu in column headers with sorting, filtering, pinning, and hiding).
 */
export const TodoTableView: React.FC<TodoTableViewProps> = ({
  todos,
  onToggleComplete,
  onToggleStar,
  onEdit,
  onDelete,
  onView,
  stats,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, TodoItem>();

  const columns = useMemo(
    () => [
      // Select All / Row Checkbox + Star + Priority Icon
      columnHelper.display({
        id: "select",
        header: ({ table }) => (
          <div className="flex items-center pl-4">
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected() ||
                (table.getIsSomePageRowsSelected() && "indeterminate")
              }
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Select all"
              className="border-slate-300 dark:border-slate-700"
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2 pl-4">
            <Checkbox
              checked={row.original.isCompleted || row.getIsSelected()}
              onCheckedChange={() => {
                row.toggleSelected();
                onToggleComplete(row.original.id);
              }}
              aria-label="Select task"
              className="border-slate-300 dark:border-slate-700"
            />
            <button
              type="button"
              onClick={() => onToggleStar(row.original.id)}
              className="text-slate-300 hover:text-amber-400 transition-colors"
              data-title={row.original.isStarred ? "Unstar" : "Star"}
            >
              <Star
                className={cn(
                  "w-3.5 h-3.5",
                  row.original.isStarred
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300 dark:text-slate-600"
                )}
              />
            </button>
            <Square
              className={cn(
                "w-3.5 h-3.5 rounded-sm",
                PRIORITY_COLOR[row.original.priority]
              )}
              strokeWidth={2.5}
              data-title={`Priority: ${row.original.priority}`}
            />
          </div>
        ),
        meta: {
          className: "w-[90px]",
        },
      }),

      // Task Name Column
      columnHelper.accessor("title", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Task Name" />
        ),
        cell: (info) => (
          <span
            onClick={() => onView(info.row.original)}
            className={cn(
              "font-medium cursor-pointer hover:text-primary transition-colors text-sm",
              info.row.original.isCompleted
                ? "line-through text-slate-400 dark:text-slate-500"
                : "text-slate-900 dark:text-white"
            )}
          >
            {info.getValue()}
          </span>
        ),
        meta: {
          className: "font-medium text-slate-800 dark:text-slate-200",
        },
      }),

      // Tags Column
      columnHelper.accessor("tags", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Tags" />
        ),
        cell: (info) => (
          <div className="flex items-center gap-1">
            {info.getValue().map((tag) => (
              <Badge
                key={tag}
                className="bg-sky-500 text-white border-0 text-[11px] px-2 py-0.5 rounded shadow-none font-normal"
              >
                {tag}
              </Badge>
            ))}
          </div>
        ),
      }),

      // Assignee Avatars
      columnHelper.accessor("assignees", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Assignee" />
        ),
        cell: (info) => (
          <AvatarGroup avatars={info.getValue()} max={3} size="sm" />
        ),
      }),

      // Created Date
      columnHelper.accessor("createdDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: (info) => (
          <span className="text-slate-500 dark:text-slate-400 text-xs">
            {info.getValue()}
          </span>
        ),
      }),

      // Progress Bar Column
      columnHelper.accessor("progress", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Progress" />
        ),
        cell: (info) => {
          const progressVal =
            info.getValue() ?? (info.row.original.isCompleted ? 100 : 30);
          return (
            <div className="flex flex-col gap-1 min-w-[130px] max-w-[160px]">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Progress : {progressVal}%
              </span>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    progressVal === 100 ? "bg-emerald-500" : "bg-primary"
                  )}
                  style={{ width: `${progressVal}%` }}
                />
              </div>
            </div>
          );
        },
      }),

      // Due Date
      columnHelper.accessor("dueDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Due Date" />
        ),
        cell: (info) => (
          <span className="text-slate-600 dark:text-slate-300 text-xs font-medium">
            {info.getValue()}
          </span>
        ),
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: (info) => <StatusBadge status={info.getValue()} />,
      }),

      // Action 3-dots matching contacts.tsx
      columnHelper.display({
        id: "actions",
        header: () => null,
        cell: ({ row }) => (
          <div className="flex justify-end pr-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-opacity"
                  data-title="Actions"
                >
                  <MoreVertical className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[140px]">
                <DropdownMenuItem
                  onClick={() => onView(row.original)}
                  className="cursor-pointer text-sm"
                >
                  <Eye className="w-4 h-4 mr-2 text-slate-500" />
                  View
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEdit(row.original)}
                  className="cursor-pointer text-sm"
                >
                  <Edit className="w-4 h-4 mr-2 text-slate-500" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(row.original)}
                  className="cursor-pointer text-red-600 focus:text-red-600 text-sm"
                >
                  <Trash2 className="w-4 h-4 mr-2 text-red-500" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        meta: {
          className: "w-[50px] text-right pr-4",
        },
      }),
    ],
    [onToggleComplete, onToggleStar, onEdit, onDelete, onView, columnHelper]
  );

  const totalCount = stats?.total ?? todos.length;
  const pendingCount = stats?.pending ?? todos.filter((t) => !t.isCompleted).length;
  const completedCount = stats?.completed ?? todos.filter((t) => t.isCompleted).length;

  return (
    <DataTable
      tableName={
        <div className="flex items-center gap-3">
          <h2 className="text-[20px] font-semibold tracking-tight text-slate-800 dark:text-slate-200 m-0">
            Todo
          </h2>
          <div className="flex items-center gap-1.5">
            <span
              className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-medium px-2 py-0.5 rounded-full"
              data-title="Total Tasks"
            >
              Total: {totalCount}
            </span>
            <span
              className="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-xs font-medium px-2 py-0.5 rounded-full"
              data-title="Pending Tasks"
            >
              Pending: {pendingCount}
            </span>
            <span
              className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-xs font-medium px-2 py-0.5 rounded-full"
              data-title="Completed Tasks"
            >
              Done: {completedCount}
            </span>
          </div>
        </div>
      }
      columns={columns as any}
      data={todos}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
    />
  );
};
