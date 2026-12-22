/**
 * @file ExpensesTableView.tsx
 * @description Enterprise TanStack Data Table for Expenses matching expenses.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Expense Name column with interactive edit triggers
 * - Category, Amount, Date, and Payment Method columns
 * - Purchased By column displaying circular avatar and full staff name
 * - Visual status badges (Approved, Pending, Rejected, New)
 * - Three dots dropdown action menu: Edit, Delete
 *
 * @module features/finance/expenses/components/ExpensesTableView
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { Edit, Trash2, MoreVertical } from "lucide-react";
import type { ExpenseItem, ExpenseStatus } from "../types/expense";
import {
  formatCategoryLabel,
  formatPaymentMethodLabel,
} from "../../../../lib/display-labels";

export interface ExpensesTableViewProps {
  expenses: ExpenseItem[];
  onEdit: (expense: ExpenseItem) => void;
  onDelete: (expense: ExpenseItem) => void;
}

export const ExpensesTableView: React.FC<ExpensesTableViewProps> = ({
  expenses,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, ExpenseItem>();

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

      // Expense Name
      columnHelper.accessor("expenseName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Expense" />
        ),
        cell: ({ row }) => (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onEdit(row.original)}
            className="h-auto px-0 py-0 hover:bg-transparent font-semibold text-slate-900 dark:text-slate-100 hover:text-primary dark:hover:text-primary text-xs text-left justify-start"
          >
            {row.original.expenseName}
          </Button>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Category
      columnHelper.accessor("category", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Category" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-700 dark:text-slate-300">
            {formatCategoryLabel(row.original.category)}
          </span>
        ),
        meta: {
          className: "w-[170px]",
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

      // Purchased By
      columnHelper.accessor((row) => row.purchasedBy.name, {
        id: "purchasedBy",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Purchased By" />
        ),
        cell: ({ row }) => {
          const purchaser = row.original.purchasedBy;
          return (
            <div className="flex items-center gap-2 py-0.5">
              <img
                src={purchaser.avatar}
                alt={purchaser.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {purchaser.name}
              </span>
            </div>
          );
        },
        meta: {
          className: "w-[180px]",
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

      // Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: ExpenseStatus = row.original.status;
          let badgeStyle =
            "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          if (status === "Approved") {
            badgeStyle =
              "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          } else if (status === "Rejected") {
            badgeStyle =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
          } else if (status === "New") {
            badgeStyle =
              "border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40";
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
          const expense = row.original;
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
                    onClick={() => onEdit(expense)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(expense)}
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
      tableName="Expenses"
      columns={columns}
      data={expenses}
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
