/**
 * @file PagesTableView.tsx
 * @description Enterprise TanStack Data Table for Content Pages matching pages.html.
 *
 * Implements:
 * - Columns: Page (Title), Page Slug, Location, Status, Actions
 * - Dropdown actions with side="bottom" sideOffset={4}: Edit and Delete
 * - Status badges: Active (soft-success), Inactive (soft-secondary)
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/content/pages/components/PagesTableView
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PageItem } from "../types/page";

export interface PagesTableViewProps {
  data: PageItem[];
  onEdit: (page: PageItem) => void;
  onDelete: (page: PageItem) => void;
}

export const PagesTableView: React.FC<PagesTableViewProps> = ({
  data,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, PageItem>();

  const columns = useMemo(
    () => [
      // 1. Page Title
      columnHelper.accessor("title", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Page" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-white text-xs">
            {row.original.title}
          </span>
        ),
        meta: {
          className: "min-w-[180px] pl-5",
        },
      }),

      // 2. Page Slug
      columnHelper.accessor("slug", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Page Slug" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            {row.original.slug}
          </span>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // 3. Location
      columnHelper.accessor("location", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Location" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.location || "Top Menu"}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // 4. Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          const badgeStyle =
            status === "Active"
              ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
              : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800";

          return (
            <Badge
              variant="outline"
              className={`${badgeStyle} text-xs font-medium px-2.5 py-0.5 rounded-xs whitespace-nowrap`}
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[120px]",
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
      tableName="Pages"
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
