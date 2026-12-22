/**
 * @file IncomeReportTableView.tsx
 * @description Enterprise TanStack Data Table for Income Report matching income-report.html.
 *
 * Implements:
 * - Columns: Income (Source Role), Amount, Date, Received From, Payment Method, Status
 * - Status styling: Received (soft-success), Pending (soft-warning)
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/IncomeReportTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
  DataTable,
  DataTableColumnHeader,
  Badge,
} from "@elovira/ui";
import type {
  IncomeReportItem,
  IncomeReportStatus,
} from "../types/income-report";
import { formatPaymentMethodLabel } from "../../../../lib/display-labels";

export interface IncomeReportTableViewProps {
  data: IncomeReportItem[];
}

export const IncomeReportTableView: React.FC<IncomeReportTableViewProps> = ({
  data,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, IncomeReportItem>();

  const columns = useMemo(
    () => [
      // Income Source Role
      columnHelper.accessor("incomeSource", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Income" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-white text-xs">
            {row.original.incomeSource}
          </span>
        ),
        meta: {
          className: "min-w-[160px] pl-5",
        },
      }),

      // Amount
      columnHelper.accessor("amount", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Amount" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-white text-xs">
            ${row.original.amount.toLocaleString()}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Date
      columnHelper.accessor("date", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Date" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.date}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Received From
      columnHelper.accessor("receivedFrom", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Received From" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-800 dark:text-slate-200 text-xs">
            {row.original.receivedFrom}
          </span>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // Payment Method
      columnHelper.accessor("paymentMethod", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Payment Method" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {formatPaymentMethodLabel(row.original.paymentMethod)}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: IncomeReportStatus = row.original.status;
          const badgeStyle =
            status === "Received"
              ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
              : "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";

          return (
            <Badge
              variant="outline"
              className={`${badgeStyle} text-xs font-medium px-2 py-0.5 rounded-xs whitespace-nowrap`}
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[120px] pr-5",
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <DataTable
      tableName="Income Report"
      columns={columns}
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
