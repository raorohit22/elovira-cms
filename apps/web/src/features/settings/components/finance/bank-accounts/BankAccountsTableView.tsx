/**
 * @file BankAccountsTableView.tsx
 * @description Bank accounts configuration table and management view matching bank-accounts-settings.html.
 *
 * Implements:
 * - Enterprise TanStack Data Table via @/components/ui/data-table primitives
 * - Columns: Account Holder Name, Bank, Branch, Account Number, ABA Number, Status, Actions
 * - Sorting, global search filter, pagination controls, and action dropdown
 * - Add, Edit, and Delete modal workflows
 *
 * @module features/settings/components/finance/bank-accounts/BankAccountsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Edit2, Trash2, Landmark } from "lucide-react";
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
import { BankAccountModal } from "./BankAccountModal";
import { INITIAL_BANK_ACCOUNTS } from "../../../data/mock-settings-data";
import type { BankAccountItem } from "../../../types/settings";

export const BankAccountsTableView: React.FC = () => {
  const [accounts, setAccounts] = useState<BankAccountItem[]>(INITIAL_BANK_ACCOUNTS);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BankAccountItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<BankAccountItem | null>(null);

  // Add new account
  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  // Edit account
  const handleEdit = (item: BankAccountItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  // Delete account
  const handleDelete = (item: BankAccountItem) => {
    setDeletingItem(item);
  };

  const handleConfirmDelete = () => {
    if (deletingItem) {
      setAccounts((prev) => prev.filter((a) => a.id !== deletingItem.id));
      setDeletingItem(null);
    }
  };

  // Save new or updated item
  const handleSave = (
    data: {
      accountHolderName: string;
      bankName: string;
      branch: string;
      accountNumber: string;
      abaNumber: string;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => {
    if (id) {
      setAccounts((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...data } : item
        )
      );
    } else {
      const newItem: BankAccountItem = {
        id: `ba-${Date.now()}`,
        ...data,
      };
      setAccounts((prev) => [newItem, ...prev]);
    }
  };

  const columnHelper =
    createColumnHelper<typeof stockFeatures, BankAccountItem>();

  const columns = useMemo(
    () => [
      // Name Column (Account Holder)
      columnHelper.accessor("accountHolderName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Landmark className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-semibold text-slate-900 dark:text-white text-xs">
              {row.original.accountHolderName}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // Bank Column
      columnHelper.accessor("bankName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Bank" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {row.original.bankName}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Branch Column
      columnHelper.accessor("branch", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Branch" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.branch}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Account Number Column
      columnHelper.accessor("accountNumber", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Account Number" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
            {row.original.accountNumber}
          </span>
        ),
        meta: {
          className: "w-[160px]",
        },
      }),

      // ABA Number Column
      columnHelper.accessor("abaNumber", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="ABA Number" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            {row.original.abaNumber}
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
            Registered Bank Accounts
          </span>
        }
        columns={columns as any}
        data={accounts}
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
            New Bank Account
          </Button>
        }
      />

      {/* Add / Edit Modal */}
      <BankAccountModal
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
        description="Are you sure want to delete this bank account?"
      />
    </div>
  );
};
