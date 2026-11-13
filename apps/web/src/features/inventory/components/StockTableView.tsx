/**
 * @file StockTableView.tsx
 * @description Enterprise TanStack Data Table for Stock Management matching stock-management.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Medicine name, location, available qty, reorder level, last updated date
 * - Health status indicators (In Stock, Low Stock, Out of Stock)
 * - Row action trigger for rapid stock adjustment
 * - Location and status filtering
 *
 * @module features/inventory/components/StockTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { SlidersHorizontal } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { StockItem } from "../types/inventory";

export interface StockTableViewProps {
  items: StockItem[];
  onAdjust: (item: StockItem) => void;
}

export const StockTableView: React.FC<StockTableViewProps> = ({
  items,
  onAdjust,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, StockItem>();

  const columns = useMemo(
    () => [
      // Checkbox Column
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
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm block">
              {row.original.medicineName}
            </span>
            {row.original.sku && (
              <span className="text-xs text-slate-500 font-mono block">
                SKU: {row.original.sku}
              </span>
            )}
          </div>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Location Column
      columnHelper.accessor("location", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Location" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">
            {row.original.location}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Available Qty Column
      columnHelper.accessor("availableQty", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Available Qty" />
        ),
        cell: ({ row }) => (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            {row.original.availableQty}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Reorder Level Column
      columnHelper.accessor("reorderLevel", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Reorder Level" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 text-sm">
            {row.original.reorderLevel}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Last Updated Column
      columnHelper.accessor("lastUpdated", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Last Updated" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 text-sm whitespace-nowrap">
            {row.original.lastUpdated}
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
          if (status === "Low Stock") {
            badgeClass =
              "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          } else if (status === "Out of Stock") {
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
          className: "w-[120px]",
        },
      }),

      // Action: Adjust Button
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[90px]",
        },
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-center justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAdjust(item)}
                className="h-7 px-2.5 rounded-sm border-primary/30 text-primary hover:bg-primary/5 hover:text-primary text-xs font-medium"
              >
                <SlidersHorizontal className="w-3 h-3 mr-1" />
                Adjust
              </Button>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onAdjust]
  );

  return (
    <DataTable
      tableName="Stock Items"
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
