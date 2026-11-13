/**
 * @file PayrollTableView.tsx
 * @description Enterprise TanStack Data Table for Payroll matching payroll.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Employee column with circular avatar and name
 * - Email, Joining Date, Role, and Monthly Salary columns
 * - "Generate Slip" button linking to payslip modal view
 * - Three dots dropdown action menu: Edit, Delete
 *
 * @module features/hrm/payroll/components/PayrollTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Edit, Trash2, MoreVertical, FileText } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PayrollRecord } from "../types/payroll";

export interface PayrollTableViewProps {
  payrollRecords: PayrollRecord[];
  onEdit: (record: PayrollRecord) => void;
  onDelete: (record: PayrollRecord) => void;
  onGenerateSlip: (record: PayrollRecord) => void;
}

export const PayrollTableView: React.FC<PayrollTableViewProps> = ({
  payrollRecords,
  onEdit,
  onDelete,
  onGenerateSlip,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, PayrollRecord>();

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

      // Employee
      columnHelper.accessor("employeeName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Employee" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5 py-1">
            <img
              src={row.original.employeeAvatar}
              alt={row.original.employeeName}
              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
            <div>
              <button
                type="button"
                onClick={() => onEdit(row.original)}
                className="font-semibold text-slate-900 dark:text-slate-100 hover:text-primary dark:hover:text-primary transition-colors text-xs text-left block"
              >
                {row.original.employeeName}
              </button>
              <span className="text-[11px] text-slate-400 block">
                {row.original.employeeId}
              </span>
            </div>
          </div>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Email
      columnHelper.accessor("email", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.email}
          </span>
        ),
        meta: {
          className: "w-[180px]",
        },
      }),

      // Joining Date
      columnHelper.accessor("joiningDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Joining Date" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
            {row.original.joiningDate}
          </span>
        ),
        meta: {
          className: "w-[150px]",
        },
      }),

      // Role
      columnHelper.accessor("role", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Role" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {row.original.role}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Salary
      columnHelper.accessor("salary", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Salary" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            ${row.original.salary.toLocaleString()}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Status / Generate Slip Action
      columnHelper.display({
        id: "statusSlip",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onGenerateSlip(row.original)}
            className="h-7 text-xs px-2.5 rounded-sm font-medium border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            Generate Slip
          </Button>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Actions Column
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[70px]",
        },
        cell: ({ row }) => {
          const record = row.original;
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
                    onClick={() => onEdit(record)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(record)}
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
    [columnHelper, onEdit, onDelete, onGenerateSlip]
  );

  return (
    <DataTable
      tableName="Payroll"
      columns={columns as any}
      data={payrollRecords}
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
