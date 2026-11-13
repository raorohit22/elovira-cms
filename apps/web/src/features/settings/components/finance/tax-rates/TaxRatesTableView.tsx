/**
 * @file TaxRatesTableView.tsx
 * @description Tax rates table and configuration view matching tax-rates-settings.html.
 *
 * Implements:
 * - Enterprise TanStack Data Table via @/components/ui/data-table primitives
 * - Columns: Tax Name, Tax Rate, Created On, Status, Actions
 * - Add, Edit, and Delete modal workflows
 * - Standardized enterprise styling tokens (rounded-xs, shadow-xs)
 *
 * @module features/settings/components/finance/tax-rates/TaxRatesTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Edit2, Trash2, Percent } from "lucide-react";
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
import { TaxRateModal } from "./TaxRateModal";
import { INITIAL_TAX_RATES } from "../../../data/mock-settings-data";
import type { TaxRateItem } from "../../../types/settings";

export const TaxRatesTableView: React.FC = () => {
  const [taxRates, setTaxRates] = useState<TaxRateItem[]>(INITIAL_TAX_RATES);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TaxRateItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<TaxRateItem | null>(null);

  // Add new tax rate
  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  // Edit tax rate
  const handleEdit = (item: TaxRateItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  // Delete tax rate
  const handleDelete = (item: TaxRateItem) => {
    setDeletingItem(item);
  };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      setTaxRates((prev) => prev.filter((t) => t.id !== deletingItem.id));
      setDeletingItem(null);
    }
  };

  // Save new or updated item
  const handleSave = (
    data: { name: string; rate: string; status: "Active" | "Inactive" },
    id?: string
  ) => {
    if (id) {
      setTaxRates((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...data } : item
        )
      );
    } else {
      const newItem: TaxRateItem = {
        id: `tr-${Date.now()}`,
        name: data.name,
        rate: data.rate,
        createdOn: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
        status: data.status,
      };
      setTaxRates((prev) => [newItem, ...prev]);
    }
  };

  const columnHelper =
    createColumnHelper<typeof stockFeatures, TaxRateItem>();

  const columns = useMemo(
    () => [
      // Tax Name Column
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Tax Name" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Percent className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {row.original.name}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Tax Rate Column
      columnHelper.accessor("rate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Tax Rate" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
            {row.original.rate}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Created On Column
      columnHelper.accessor("createdOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.createdOn}
          </span>
        ),
        meta: {
          className: "w-[160px]",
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
            Configured Tax Rates
          </span>
        }
        columns={columns as any}
        data={taxRates}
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
            Add Tax Rate
          </Button>
        }
      />

      {/* Add / Edit Modal */}
      <TaxRateModal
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
        description="Are you sure want to delete this tax rate?"
      />
    </div>
  );
};
