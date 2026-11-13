/**
 * @file LeavesTableView.tsx
 * @description Enterprise TanStack Data Table for Employee Leaves matching leaves.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Employee column with circular avatar and name
 * - Leave type classification
 * - Date duration range and Day count columns
 * - Applied On date column
 * - Status badges (Approved: emerald, Rejected: rose, Pending: amber)
 * - Three dots dropdown action menu: Edit, Delete
 * - Integrated filter toolbar: search, canonical date-range picker, status filter
 *
 * @module features/hrm/leaves/components/LeavesTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Edit, Trash2, MoreVertical } from "lucide-react";
import { parse } from "date-fns";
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
import type { LeaveRequest } from "../types/leave";

export interface LeavesTableViewProps {
  leaves: LeaveRequest[];
  onEdit: (leave: LeaveRequest) => void;
  onDelete: (leave: LeaveRequest) => void;
}

export const LeavesTableView: React.FC<LeavesTableViewProps> = ({
  leaves,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date } | undefined>();

  // Filter leaves based on selected date range (if chosen from calendar filter)
  const filteredLeaves = useMemo(() => {
    let result = leaves;

    if (dateRange?.from) {
      const fromTime = new Date(dateRange.from).setHours(0, 0, 0, 0);
      const toTime = new Date(dateRange.to || dateRange.from).setHours(23, 59, 59, 999);

      result = result.filter((l) => {
        try {
          const lFrom = parse(l.fromDate, "dd MMM yyyy", new Date()).getTime();
          const lTo = parse(l.toDate, "dd MMM yyyy", new Date()).getTime();
          return lTo >= fromTime && lFrom <= toTime;
        } catch {
          return true;
        }
      });
    }

    return result;
  }, [leaves, dateRange]);

  const columnHelper = createColumnHelper<typeof stockFeatures, LeaveRequest>();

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

      // ID
      columnHelper.accessor("id", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="ID" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-xs text-slate-700 dark:text-slate-300">
            #{row.original.id}
          </span>
        ),
        meta: {
          className: "w-[100px]",
        },
      }),

      // Employee
      columnHelper.accessor("employeeName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Employee" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3 py-1">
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
              {row.original.reason && (
                <span className="text-[11px] text-slate-500 block truncate max-w-[200px]">
                  {row.original.reason}
                </span>
              )}
            </div>
          </div>
        ),
        meta: {
          className: "min-w-[200px]",
        },
      }),

      // Leave Type
      columnHelper.accessor("leaveType", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Leave Type" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            {row.original.leaveType}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Date Range
      columnHelper.accessor("fromDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Date" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {row.original.fromDate} - {row.original.toDate}
          </span>
        ),
        meta: {
          className: "w-[200px]",
        },
      }),

      // Day Count
      columnHelper.accessor("daysCount", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Day" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {row.original.daysCount.toString().padStart(2, "0")}{" "}
            {row.original.daysCount === 1 ? "Day" : "Days"}
          </span>
        ),
        meta: {
          className: "w-[100px]",
        },
      }),

      // Applied On
      columnHelper.accessor("appliedOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Applied On" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.appliedOn}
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
          const status = row.original.status;
          let badgeStyle =
            "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          if (status === "Approved") {
            badgeStyle =
              "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          } else if (status === "Rejected") {
            badgeStyle =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
          }

          return (
            <Badge
              variant="outline"
              className={`${badgeStyle} text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap`}
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[110px]",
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
          const leave = row.original;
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
                    onClick={() => onEdit(leave)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(leave)}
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
      tableName="Leaves"
      columns={columns as any}
      data={filteredLeaves}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
      dateRangeFilter={{
        date: dateRange,
        setDate: setDateRange,
      }}
      tableClassName="min-w-full"
    />
  );
};
