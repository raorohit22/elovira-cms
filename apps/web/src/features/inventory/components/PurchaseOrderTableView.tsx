/**
 * @file PurchaseOrderTableView.tsx
 * @description Enterprise TanStack Data Table for purchase orders matching purchase-orders.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Order ID, supplier, items, order date, amount, and status
 * - Row action trigger for detailed PO view
 *
 * @module features/inventory/components/PurchaseOrderTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Eye } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { PurchaseOrder } from "../types/inventory";

export interface PurchaseOrderTableViewProps {
  orders: PurchaseOrder[];
  onView: (order: PurchaseOrder) => void;
}

export const PurchaseOrderTableView: React.FC<PurchaseOrderTableViewProps> = ({
  orders,
  onView,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, PurchaseOrder>();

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

      // Order ID
      columnHelper.accessor("orderId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Order ID" />
        ),
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => onView(row.original)}
            className="font-semibold text-primary hover:underline cursor-pointer text-sm font-mono whitespace-nowrap text-left"
          >
            {row.original.orderId}
          </button>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Supplier
      columnHelper.accessor("supplier", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Supplier" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-900 dark:text-slate-100 text-sm">
            {row.original.supplier}
          </span>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // Items
      columnHelper.accessor("items", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Items" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-300 block max-w-xs truncate">
            {row.original.items}
          </span>
        ),
        meta: {
          className: "min-w-[200px]",
        },
      }),

      // Order Date
      columnHelper.accessor("orderDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Order Date" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {row.original.orderDate}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Amount
      columnHelper.accessor("amount", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Amount" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm whitespace-nowrap">
            ${row.original.amount.toLocaleString("en-US", { minimumFractionDigits: 0 })}
          </span>
        ),
        meta: {
          className: "w-[110px]",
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
          if (status === "Pending Approval") {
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
          className: "w-[140px]",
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
              title="View PO Details"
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
      tableName="Purchase Orders"
      columns={columns as any}
      data={orders}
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
