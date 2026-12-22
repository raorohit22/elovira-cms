/**
 * @file SuppliersTableView.tsx
 * @description Enterprise TanStack Data Table for Suppliers matching data table standard across Preclinic.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Supplier company name & category taxonomy
 * - Contact information (phone & email)
 * - Facility location (city & country)
 * - Monthly orders volume & on-time fulfillment rate
 * - Active / Inactive operational status badges
 * - Action buttons: View, Edit, Delete
 *
 * @module features/inventory/components/SuppliersTableView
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
} from "@elovira/ui";
import { Eye, Edit, Trash2, Truck } from "lucide-react";
import type { Supplier } from "../types/inventory";
import {
  formatCategoryLabel,
  formatStatusText,
} from "@/lib/display-labels";

export interface SuppliersTableViewProps {
  suppliers: Supplier[];
  onView: (supplier: Supplier) => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
}

export const SuppliersTableView: React.FC<SuppliersTableViewProps> = ({
  suppliers,
  onView,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Supplier>();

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

      // Supplier Name & Category
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Supplier" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5 py-1">
            <span className="w-8 h-8 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
              <Truck className="w-4 h-4" />
            </span>
            <div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onView(row.original)}
                className="h-auto px-0 py-0 hover:bg-transparent font-semibold text-slate-900 dark:text-slate-100 hover:text-primary dark:hover:text-primary text-sm text-left justify-start block"
              >
                {row.original.name}
              </Button>
              <span className="text-[11px] text-slate-500 block leading-tight">
                {formatCategoryLabel(row.original.category)}
              </span>
            </div>
          </div>
        ),
        meta: {
          className: "min-w-[220px]",
        },
      }),

      // Contact Information
      columnHelper.display({
        id: "contact",
        header: "Contact",
        cell: ({ row }) => (
          <div className="text-xs space-y-0.5">
            <span className="font-mono text-slate-700 dark:text-slate-300 block">
              {row.original.phone}
            </span>
            <span className="text-slate-500 text-[11px] block truncate max-w-[180px]">
              {row.original.email}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Location
      columnHelper.accessor("city", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Location" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.city ? `${row.original.city}, ` : ""}
            {row.original.country}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Orders MTD
      columnHelper.accessor("ordersThisMonth", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Orders (MTD)" />
        ),
        cell: ({ row }) => (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            {row.original.ordersThisMonth}
          </span>
        ),
        meta: {
          className: "w-[110px]",
        },
      }),

      // On-Time Fulfillment Rate
      columnHelper.accessor("onTimeRate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="On-Time Rate" />
        ),
        cell: ({ row }) => {
          const rate = row.original.onTimeRate;
          const isHigh = rate >= 90;
          return (
            <span
              className={`font-semibold text-xs ${
                isHigh
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-amber-600 dark:text-amber-400"
              }`}
            >
              {rate}%
            </span>
          );
        },
        meta: {
          className: "w-[120px]",
        },
      }),

      // Status Column
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          const isActive = status === "Active";
          return (
            <Badge
              variant="outline"
              className={
                isActive
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
                  : "border-slate-300 dark:border-slate-700 text-slate-500 bg-slate-50 dark:bg-slate-800 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
              }
            >
              {formatStatusText(status)}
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
          className: "text-right pr-6 w-[120px]",
        },
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onView(row.original)}
              className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-0"
              title="View Supplier Details"
            >
              <Eye className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(row.original)}
              className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-primary hover:border-primary/40 p-0"
              title="Edit Supplier"
            >
              <Edit className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(row.original)}
              className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300 p-0"
              title="Delete Supplier"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      }),
    ],
    [columnHelper, onView, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Suppliers"
      columns={columns}
      data={suppliers}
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
