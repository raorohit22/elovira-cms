/**
 * @file TransfersTableView.tsx
 * @description Enterprise TanStack Data Table for stock transfers matching transfers.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Transfer ID, medicine name, source & destination facilities, quantity, date, and status
 * - Row action trigger for detailed transfer view
 *
 * @module features/inventory/components/TransfersTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Eye, ArrowRight } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { StockTransfer } from "../types/inventory";

export interface TransfersTableViewProps {
  transfers: StockTransfer[];
  onView: (transfer: StockTransfer) => void;
}

export const TransfersTableView: React.FC<TransfersTableViewProps> = ({
  transfers,
  onView,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, StockTransfer>();

  const columns = useMemo(
    () => [
      // Checkbox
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

      // Transfer ID
      columnHelper.accessor("transferId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Transfer ID" />
        ),
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => onView(row.original)}
            className="font-semibold text-primary hover:underline cursor-pointer text-sm font-mono whitespace-nowrap text-left"
          >
            {row.original.transferId}
          </button>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Medicine
      columnHelper.accessor("medicineName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Medicine" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
            {row.original.medicineName}
          </span>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // Route (From -> To)
      columnHelper.display({
        id: "route",
        header: "Transfer Route",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              {row.original.fromLocation}
            </span>
            <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              {row.original.toLocation}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[200px]",
        },
      }),

      // Quantity
      columnHelper.accessor("quantity", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Quantity" />
        ),
        cell: ({ row }) => (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            {row.original.quantity}
          </span>
        ),
        meta: {
          className: "w-[100px]",
        },
      }),

      // Date
      columnHelper.accessor("date", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Date" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {row.original.date}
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
          let badgeClass =
            "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          if (status === "Pending") {
            badgeClass =
              "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          } else if (status === "In Transit") {
            badgeClass =
              "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40";
          } else if (status === "Cancelled") {
            badgeClass =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
          }

          return (
            <Badge
              variant="outline"
              className={`${badgeClass} text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap`}
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[130px]",
        },
      }),

      // Actions
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[70px]",
        },
        cell: ({ row }) => (
          <div className="flex items-center justify-end">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onView(row.original)}
              className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-0"
              title="View Transfer Details"
            >
              <Eye className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      }),
    ],
    [columnHelper, onView]
  );

  return (
    <DataTable
      tableName="Stock Transfers"
      columns={columns as any}
      data={transfers}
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
