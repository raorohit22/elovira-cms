/**
 * @file DepartmentsTableView.tsx
 * @description Enterprise TanStack Data Table for Departments matching hrm-departments.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Department name with Building2 icon and description subtitle
 * - Created date column
 * - Doctor/Staff allocation headcount column
 * - Active / Inactive operational status badges
 * - Three dots dropdown action menu: Edit, Delete
 *
 * @module features/hrm/departments/components/DepartmentsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
  DataTable,
  DataTableColumnHeader,
  Button,
  Badge,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { Edit, Trash2, MoreVertical } from "lucide-react";
import type { Department } from "../types/department";
import { formatStatusText } from "@/lib/display-labels";

export interface DepartmentsTableViewProps {
  departments: Department[];
  onEdit: (department: Department) => void;
  onDelete: (department: Department) => void;
}

export const DepartmentsTableView: React.FC<DepartmentsTableViewProps> = ({
  departments,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Department>();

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

      // Department Name & Description
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Department" />
        ),
        cell: ({ row }) => (
          <div className="py-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onEdit(row.original)}
              className="h-auto px-0 py-0 hover:bg-transparent font-semibold text-slate-900 dark:text-slate-100 hover:text-primary dark:hover:text-primary text-sm text-left justify-start block"
            >
              {row.original.name}
            </Button>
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

      // No of Doctor
      columnHelper.accessor("doctorCount", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="No of Doctor" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-sm">
            {row.original.doctorCount}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const isActive = String(row.original.status || "").toLowerCase() === "active";
          return (
            <Badge
              variant="outline"
              className={
                isActive
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
                  : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
              }
            >
              {formatStatusText(row.original.status)}
            </Badge>
          );
        },
        meta: {
          className: "w-[110px]",
        },
      }),

      // Actions Column (Three dots dropdown matching hrm-departments.html)
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[70px]",
        },
        cell: ({ row }) => {
          const dept = row.original;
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
                    onClick={() => onEdit(dept)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(dept)}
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
      tableName="Departments"
      columns={columns}
      data={departments}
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
