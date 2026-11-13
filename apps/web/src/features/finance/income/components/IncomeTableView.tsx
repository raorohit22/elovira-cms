/**
 * @file IncomeTableView.tsx
 * @description Enterprise TanStack Data Table for Hospital Income matching income.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Income Name column with interactive edit triggers
 * - Amount, Date, and Payment Method columns
 * - Received From column displaying patient avatar and full name
 * - Visual status badges (Received: emerald, Pending: amber, Failed: rose)
 * - Three dots dropdown action menu: Edit, Delete
 *
 * @module features/finance/income/components/IncomeTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Edit, Trash2, MoreVertical } from "lucide-react";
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
import type { IncomeItem, IncomeStatus } from "../types/income";

export interface IncomeTableViewProps {
  incomeRecords: IncomeItem[];
  onEdit: (income: IncomeItem) => void;
  onDelete: (income: IncomeItem) => void;
}

export const IncomeTableView: React.FC<IncomeTableViewProps> = ({
  incomeRecords,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, IncomeItem>();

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

      // Income Name
      columnHelper.accessor("incomeName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Income Name" />
        ),
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => onEdit(row.original)}
            className="font-semibold text-slate-900 dark:text-slate-100 hover:text-primary dark:hover:text-primary transition-colors text-xs text-left"
          >
            {row.original.incomeName}
          </button>
        ),
        meta: {
          className: "min-w-[200px]",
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
      columnHelper.accessor((row) => row.receivedFrom.name, {
        id: "receivedFrom",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Received From" />
        ),
        cell: ({ row }) => {
          const payer = row.original.receivedFrom;
          return (
            <div className="flex items-center gap-2 py-0.5">
              <img
                src={payer.avatar}
                alt={payer.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {payer.name}
              </span>
            </div>
          );
        },
        meta: {
          className: "w-[190px]",
        },
      }),

      // Payment Method
      columnHelper.accessor("paymentMethod", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Payment Method" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
            {row.original.paymentMethod}
          </span>
        ),
        meta: {
          className: "w-[150px]",
        },
      }),

      // Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: IncomeStatus = row.original.status;
          let badgeStyle =
            "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          if (status === "Received") {
            badgeStyle =
              "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          } else if (status === "Failed") {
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
          className: "w-[120px]",
        },
      }),

      // Action Menu
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[70px]",
        },
        cell: ({ row }) => {
          const income = row.original;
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
                    onClick={() => onEdit(income)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(income)}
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
      tableName="Income"
      columns={columns as any}
      data={incomeRecords}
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
