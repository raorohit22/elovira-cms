/**
 * @file AnnouncementsTableView.tsx
 * @description Enterprise TanStack Data Table for Announcements matching announcements.html.
 *
 * Implements:
 * - Columns: Created On, Announcement (Title + Content), Type, Status, Actions
 * - Dropdown actions with side="bottom" sideOffset={4}: Edit and Delete
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/support/announcements/components/AnnouncementsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AnnouncementItem } from "../types/announcement";

export interface AnnouncementsTableViewProps {
  data: AnnouncementItem[];
  onEdit: (announcement: AnnouncementItem) => void;
  onDelete: (announcement: AnnouncementItem) => void;
}

export const AnnouncementsTableView: React.FC<AnnouncementsTableViewProps> = ({
  data,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, AnnouncementItem>();

  const columns = useMemo(
    () => [
      // 1. Created On
      columnHelper.accessor("createdOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap pl-5">
            {row.original.createdOn}
          </span>
        ),
        meta: {
          className: "w-[130px] pl-5",
        },
      }),

      // 2. Announcement (Title + Subtext)
      columnHelper.accessor("title", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Announcement" />
        ),
        cell: ({ row }) => (
          <div className="space-y-0.5 max-w-lg">
            <h6 className="font-semibold text-slate-900 dark:text-white text-xs">
              {row.original.title}
            </h6>
            <p
              className="text-2xs text-slate-500 dark:text-slate-400 line-clamp-1"
              title={row.original.content}
            >
              {row.original.content}
            </p>
          </div>
        ),
        meta: {
          className: "min-w-[280px]",
        },
      }),

      // 3. Type
      columnHelper.accessor("type", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Type" />
        ),
        cell: ({ row }) => (
          <span className="inline-flex items-center px-2 py-0.5 rounded-xs text-2xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {row.original.type}
          </span>
        ),
        meta: {
          className: "w-[150px]",
        },
      }),

      // 4. Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const isActive = row.original.status === "Active";
          return (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-xs text-2xs font-medium border ${
                isActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                  : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800"
              }`}
            >
              {row.original.status}
            </span>
          );
        },
        meta: {
          className: "w-[110px]",
        },
      }),

      // 5. Actions Dropdown
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end pr-5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 rounded-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs min-w-[130px] shadow-xs"
              >
                <DropdownMenuItem
                  onClick={() => onEdit(row.original)}
                  className="gap-2 text-xs py-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-slate-500" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(row.original)}
                  className="gap-2 text-xs py-1.5 text-rose-600 dark:text-rose-400 cursor-pointer focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        meta: {
          className: "w-[80px]",
        },
      }),
    ],
    [columnHelper, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Announcements"
      columns={columns as any}
      data={data}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
      tableClassName="min-w-full"
    />
  );
};
