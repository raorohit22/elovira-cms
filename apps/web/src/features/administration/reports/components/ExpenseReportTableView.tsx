/**
 * @file ExpenseReportTableView.tsx
 * @description Enterprise TanStack Data Table for Expense Report matching expense-report.html.
 *
 * Implements:
 * - Columns: Expense, Category, Amount, Date, Purchased By, Status, Payment Method
 * - Badges: Approved (emerald), Pending (amber), Rejected (rose), New (sky)
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/ExpenseReportTableView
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
  ExpenseReportItem,
  ExpenseReportStatus,
} from "../types/expense-report";
import {
  formatCategoryLabel,
  formatPaymentMethodLabel,
} from "../../../../lib/display-labels";

export interface ExpenseReportTableViewProps {
  data: ExpenseReportItem[];
}

export const ExpenseReportTableView: React.FC<ExpenseReportTableViewProps> = ({
  data,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, ExpenseReportItem>();

  const columns = useMemo(
    () => [
      // Expense Name
      columnHelper.accessor("expenseName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Expense" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-white text-xs">
            {row.original.expenseName}
          </span>
        ),
        meta: {
          className: "min-w-[170px] pl-5",
        },
      }),

      // Category
      columnHelper.accessor("category", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Category" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {formatCategoryLabel(row.original.category)}
          </span>
        ),
        meta: {
          className: "w-[150px]",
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
          className: "w-[110px]",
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
          className: "w-[130px]",
        },
      }),

      // Purchased By
      columnHelper.accessor("purchasedBy", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Purchased By" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-800 dark:text-slate-200 text-xs">
            {row.original.purchasedBy}
          </span>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: ExpenseReportStatus = row.original.status;
          let badgeStyle = "";

          switch (status) {
            case "Approved":
              badgeStyle =
                "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
              break;
            case "Pending":
              badgeStyle =
                "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
              break;
            case "Rejected":
              badgeStyle =
                "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
              break;
            case "New":
              badgeStyle =
                "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40";
              break;
          }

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
          className: "w-[120px]",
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
          className: "w-[130px] pr-5",
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <DataTable
      tableName="Expenses Report"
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
