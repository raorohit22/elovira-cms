/**
 * @file TransactionsTableView.tsx
 * @description Enterprise TanStack Data Table for clinic transactions matching transactions.html.
 *
 * Implements:
 * - Read-only transaction ledger view (no checkbox column, no action column per requirements)
 * - Sortable columns for Transaction ID, Patient, Description, Paid Date, Method, Amount, and Status
 * - Patient avatar and name display
 * - Visual status badges (Completed: emerald, Pending: amber, Cancelled: rose)
 * - Integrated global search, sorting, and pagination via DataTable
 *
 * @module features/finance/transactions/components/TransactionsTableView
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
import type { TransactionItem, TransactionStatus } from "../types/transaction";
import {
  formatPaymentMethodLabel,
  formatStatusText,
} from "@/lib/display-labels";
import { useModuleTableView } from "@/hooks/useModuleTableView";
import type { DataTableSavedViewItem } from "@elovira/ui/data-table";

const TX_PRESETS: DataTableSavedViewItem[] = [
  {
    id: "preset_tx_completed",
    name: "Settled / Completed",
    isPreset: true,
    state: { columnFilters: [{ id: "status", operator: "any_of", value: "completed, paid, settled" }] },
  },
  {
    id: "preset_tx_pending",
    name: "Pending",
    isPreset: true,
    state: { columnFilters: [{ id: "status", operator: "equals", value: "pending" }] },
  },
];

export interface TransactionsTableViewProps {
  transactions: TransactionItem[];
}

export const TransactionsTableView: React.FC<TransactionsTableViewProps> = ({
  transactions,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const tableViewProps = useModuleTableView({
    moduleKey: "finance.transactions",
    presetViews: TX_PRESETS,
  });

  const columnHelper =
    createColumnHelper<typeof stockFeatures, TransactionItem>();

  const columns = useMemo(
    () => [
      // Transaction ID
      columnHelper.accessor("transactionId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Transaction ID" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-primary text-xs">
            {row.original.transactionId}
          </span>
        ),
        meta: {
          className: "w-[150px] pl-5",
        },
      }),

      // Patient
      columnHelper.accessor((row) => row.patient.name, {
        id: "patient",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Patient" />
        ),
        cell: ({ row }) => {
          const patient = row.original.patient;
          return (
            <div className="flex items-center gap-2 py-0.5">
              <img
                src={patient.avatar}
                alt={patient.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {patient.name}
              </span>
            </div>
          );
        },
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Description
      columnHelper.accessor("description", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Description" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-700 dark:text-slate-300">
            {row.original.description}
          </span>
        ),
        meta: {
          className: "min-w-[190px]",
        },
      }),

      // Paid Date
      columnHelper.accessor("paidDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Paid Date" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.paidDate}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Payment Method
      columnHelper.accessor("paymentMethod", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Payment Method" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
            {formatPaymentMethodLabel(row.original.paymentMethod)}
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
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            ${row.original.amount.toLocaleString()}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: TransactionStatus = row.original.status;
          const lower = String(status || "").toLowerCase();
          let badgeStyle =
            "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          if (lower === "completed" || lower === "paid" || lower === "settled") {
            badgeStyle =
              "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          } else if (lower === "cancelled" || lower === "failed") {
            badgeStyle =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
          }

          return (
            <Badge
              variant="outline"
              className={`${badgeStyle} text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap`}
            >
              {formatStatusText(status)}
            </Badge>
          );
        },
        meta: {
          className: "w-[130px] pr-5",
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <DataTable
      tableName="Transactions"
      columns={columns}
      data={transactions}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
      tableClassName="min-w-full"
      {...tableViewProps}
    />
  );
};
