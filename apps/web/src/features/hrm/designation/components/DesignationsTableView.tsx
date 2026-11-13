/**
 * @file DesignationsTableView.tsx
 * @description Enterprise TanStack Data Table for Designations matching designation.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Designation name with description subtitle and clickable edit trigger
 * - Department column for organizational mapping
 * - Created date column
 * - Active / Inactive operational status badges
 * - Three dots dropdown action menu: Edit, Delete
 *
 * @module features/hrm/designation/components/DesignationsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Edit, Trash2, MoreVertical } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Designation } from "../types/designation";

export interface DesignationsTableViewProps {
  designations: Designation[];
  onEdit: (designation: Designation) => void;
  onDelete: (designation: Designation) => void;
}

export const DesignationsTableView: React.FC<DesignationsTableViewProps> = ({
  designations,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Designation>();

  const columns = useMemo(
    () => [
      // Checkbox Selection
      columnHelper.display({
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="border-slate-300 dark:border-slate-700"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="border-slate-300 dark:border-slate-700"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        meta: {
          className: "w-[50px] pl-5",
        },
      }),

      // Designation Name & Description
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Designation" />
        ),
        cell: ({ row }) => (
          <div className="py-1">
            <button
              type="button"
              onClick={() => onEdit(row.original)}
              className="font-semibold text-slate-900 dark:text-slate-100 hover:text-primary dark:hover:text-primary transition-colors text-sm text-left block"
            >
              {row.original.name}
            </button>
            {row.original.description && (
              <span className="text-[11px] text-slate-500 block truncate max-w-[280px]">
                {row.original.description}
              </span>
            )}
          </div>
        ),
        meta: {
          className: "min-w-[200px]",
        },
      }),

      // Department
      columnHelper.accessor("department", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Department" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {row.original.department}
          </span>
        ),
        meta: {
          className: "w-[150px]",
        },
      }),

      // Created Date
      columnHelper.accessor("createdDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created Date" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-700 dark:text-slate-300">
            {row.original.createdDate}
          </span>
        ),
        meta: {
          className: "w-[160px]",
        },
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const isActive = row.original.status === "Active";
          return (
            <Badge
              variant="outline"
              className={
                isActive
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
                  : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
              }
            >
              {row.original.status}
            </Badge>
          );
        },
        meta: {
          className: "w-[110px]",
        },
      }),

      // Actions Column (Three dots dropdown matching designation.html)
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[70px]",
        },
        cell: ({ row }) => {
          const designation = row.original;
          return (
            <div className="flex items-center justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="w-7 h-7 rounded-sm p-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    title="Actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[130px] rounded-sm shadow-sm z-[1100]"
                >
                  <DropdownMenuItem
                    className="cursor-pointer text-xs"
                    onClick={() => onEdit(designation)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(designation)}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Designation"
      columns={columns as any}
      data={designations}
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
