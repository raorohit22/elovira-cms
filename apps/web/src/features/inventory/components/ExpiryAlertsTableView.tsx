/**
 * @file ExpiryAlertsTableView.tsx
 * @description Enterprise TanStack Data Table for tracking pharmaceutical expiration dates and critical batch lots.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Color-coded expiration urgency badges
 * - Batch lot identifier tracking
 * - Direct Write-off and Reorder operational buttons
 *
 * @module features/inventory/components/ExpiryAlertsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Trash2, ShoppingCart } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { ExpiryAlertItem } from "../types/inventory";

export interface ExpiryAlertsTableViewProps {
  items: ExpiryAlertItem[];
  onWriteOff: (item: ExpiryAlertItem) => void;
  onReorder: (item: ExpiryAlertItem) => void;
}

export const ExpiryAlertsTableView: React.FC<ExpiryAlertsTableViewProps> = ({
  items,
  onWriteOff,
  onReorder,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, ExpiryAlertItem>();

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

      // Medicine Column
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
          className: "min-w-[180px]",
        },
      }),

      // Batch No Column
      columnHelper.accessor("batchNumber", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Batch No." />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium text-slate-700 dark:text-slate-300">
            {row.original.batchNumber}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Location Column
      columnHelper.accessor("location", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Location" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {row.original.location}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Quantity Column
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

      // Expiry Date Column
      columnHelper.accessor("expiryDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Expiry Date" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
            {row.original.expiryDate}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Status Column
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          let badgeClass =
            "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          if (status === "Expired") {
            badgeClass =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
          } else if (status.includes("5 Days") || status.includes("7 Days")) {
            badgeClass =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
          } else if (status.includes("14 Days")) {
            badgeClass =
              "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          } else if (status.includes("28 Days")) {
            badgeClass =
              "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40";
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
          className: "w-[150px]",
        },
      }),

      // Actions Column (Write-off & Reorder)
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[180px]",
        },
        cell: ({ row }) => {
          const item = row.original;
          const isGood = item.status === "Good";
          return (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={isGood}
                onClick={() => onWriteOff(item)}
                className="h-7 px-2 rounded-sm border-rose-200 dark:border-rose-900/50 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-medium disabled:opacity-40"
              >
                <Trash2 className="w-3 h-3 mr-1" />
                Write-off
              </Button>
              <Button
                size="sm"
                disabled={isGood}
                onClick={() => onReorder(item)}
                className="h-7 px-2 rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium shadow-xs disabled:opacity-40"
              >
                <ShoppingCart className="w-3 h-3 mr-1" />
                Reorder
              </Button>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onWriteOff, onReorder]
  );

  return (
    <DataTable
      tableName="Expiry Alerts"
      columns={columns as any}
      data={items}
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
