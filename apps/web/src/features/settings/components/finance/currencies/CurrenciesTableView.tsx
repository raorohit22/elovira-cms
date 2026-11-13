/**
 * @file CurrenciesTableView.tsx
 * @description Currency configuration table and management view matching currencies-settings.html.
 *
 * Implements:
 * - Enterprise TanStack Data Table via @/components/ui/data-table primitives
 * - Columns: Currency (with Default badge indicator), Code, Symbol, Exchange Rate, Status, Actions
 * - Add, Edit, and Delete modal workflows
 * - Standardized enterprise styling tokens (rounded-xs, shadow-xs)
 *
 * @module features/settings/components/finance/currencies/CurrenciesTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Edit2, Trash2, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { CurrencyModal } from "./CurrencyModal";
import { INITIAL_CURRENCIES } from "../../../data/mock-settings-data";
import type { CurrencyItem } from "../../../types/settings";

export const CurrenciesTableView: React.FC = () => {
  const [currencies, setCurrencies] = useState<CurrencyItem[]>(INITIAL_CURRENCIES);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CurrencyItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CurrencyItem | null>(null);

  // Add new currency
  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  // Edit currency
  const handleEdit = (item: CurrencyItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  // Delete currency
  const handleDelete = (item: CurrencyItem) => {
    setDeletingItem(item);
  };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      setCurrencies((prev) => prev.filter((c) => c.id !== deletingItem.id));
      setDeletingItem(null);
    }
  };

  // Save new or updated item
  const handleSave = (
    data: {
      name: string;
      code: string;
      symbol: string;
      exchangeRate: string;
      isDefault: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => {
    if (id) {
      setCurrencies((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            return { ...item, ...data };
          }
          // If the updated item is default, unset default on others
          return data.isDefault ? { ...item, isDefault: false } : item;
        })
      );
    } else {
      const newItem: CurrencyItem = {
        id: `curr-${Date.now()}`,
        ...data,
      };
      setCurrencies((prev) => [
        newItem,
        ...(data.isDefault
          ? prev.map((item) => ({ ...item, isDefault: false }))
          : prev),
      ]);
    }
  };

  const columnHelper =
    createColumnHelper<typeof stockFeatures, CurrencyItem>();

  const columns = useMemo(
    () => [
      // Currency Column (Name + Default badge)
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Currency" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Coins className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-medium text-slate-800 dark:text-slate-200 text-xs">
              {row.original.name}
            </span>
            {row.original.isDefault && (
              <Badge
                variant="outline"
                className="border-primary/30 text-primary bg-primary/10 text-[10px] px-1.5 py-0 rounded-xs"
              >
                Default
              </Badge>
            )}
          </div>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Code Column
      columnHelper.accessor("code", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Code" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
            {row.original.code}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Symbol Column
      columnHelper.accessor("symbol", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Symbol" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-xs text-slate-900 dark:text-white">
            {row.original.symbol}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Exchange Rate Column
      columnHelper.accessor("exchangeRate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Exchange Rate" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            {row.original.exchangeRate}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Status Column
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const isActive = row.original.status === "Active";
          return (
            <Badge
              variant="outline"
              className={
                isActive
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs px-2 py-0.5 rounded-xs"
                  : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs px-2 py-0.5 rounded-xs"
              }
            >
              {row.original.status}
            </Badge>
          );
        },
        meta: {
          className: "w-[120px]",
        },
      }),

      // Actions Column
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end pr-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 p-0 rounded-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Actions"
                >
                  <MoreVertical className="w-3.5 h-3.5 text-slate-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32 rounded-xs">
                <DropdownMenuItem
                  onClick={() => handleEdit(row.original)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDelete(row.original)}
                  className="cursor-pointer gap-2 text-xs text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        meta: {
          className: "w-[80px] text-right",
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <div className="space-y-4">
      {/* TanStack Enterprise Data Table */}
      <DataTable
        tableName={
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Supported Currencies
          </span>
        }
        columns={columns as any}
        data={currencies}
        sorting={sorting}
        setSorting={setSorting}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        tableClassName="min-w-full"
        extraActions={
          <Button
            size="sm"
            onClick={handleAddNew}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Currency
          </Button>
        }
      />

      {/* Add / Edit Modal */}
      <CurrencyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        item={editingItem}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete this currency?"
      />
    </div>
  );
};
