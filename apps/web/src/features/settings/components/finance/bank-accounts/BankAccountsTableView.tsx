/**
 * @file BankAccountsTableView.tsx
 * @description Settlement bank accounts CRUD table persisted via `/settings/finance.bank_accounts`.
 *
 * @module features/settings/components/finance/bank-accounts/BankAccountsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  Badge,
  Button,
  DataTable,
  DataTableColumnHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  toast,
} from "@elovira/ui";
import { Edit2, Landmark, MoreVertical, Plus, Trash2 } from "lucide-react";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import type { BankAccountItem } from "../../../types/settings";
import { BankAccountModal } from "./BankAccountModal";
import { formatStatusText } from "@/lib/display-labels";

const columnHelper = createColumnHelper<typeof stockFeatures, BankAccountItem>();

export const BankAccountsTableView: React.FC = () => {
  const { data: accounts, save } = useTenantSetting<BankAccountItem[]>(
    "finance.bank_accounts",
    [],
  );
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BankAccountItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<BankAccountItem | null>(null);

  const persist = async (next: BankAccountItem[], msg: string) => {
    try {
      await save(next);
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save bank account");
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    const next = accounts.filter((a) => a.id !== deletingItem.id);
    setDeletingItem(null);
    void persist(next, "Bank account removed");
  };

  const handleSave = (
    data: {
      accountHolderName: string;
      bankName: string;
      branch: string;
      accountNumber: string;
      abaNumber: string;
      status: "Active" | "Inactive";
    },
    id?: string,
  ) => {
    const next = id
      ? accounts.map((item) => (item.id === id ? { ...item, ...data } : item))
      : [{ id: `ba-${Date.now()}`, ...data }, ...accounts];
    void persist(next, id ? "Bank account updated" : "Bank account added");
  };

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("accountHolderName", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <Landmark className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="font-semibold text-slate-900 dark:text-white text-xs">{row.original.accountHolderName}</span>
            </div>
          ),
          meta: { className: "min-w-[160px]" },
        }),
        columnHelper.accessor("bankName", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Bank" />,
          cell: ({ row }) => <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{row.original.bankName}</span>,
          meta: { className: "w-[140px]" },
        }),
        columnHelper.accessor("branch", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Branch" />,
          cell: ({ row }) => <span className="text-xs text-slate-600 dark:text-slate-400">{row.original.branch}</span>,
          meta: { className: "w-[140px]" },
        }),
        columnHelper.accessor("accountNumber", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Account Number" />,
          cell: ({ row }) => <span className="font-mono text-xs text-slate-700 dark:text-slate-300">{row.original.accountNumber}</span>,
          meta: { className: "w-[160px]" },
        }),
        columnHelper.accessor("abaNumber", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="ABA Number" />,
          cell: ({ row }) => <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{row.original.abaNumber}</span>,
          meta: { className: "w-[130px]" },
        }),
        columnHelper.accessor("status", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
          cell: ({ row }) => {
            const isActive = String(row.original.status || "").toLowerCase() === "active";
            return (
              <Badge
                variant="outline"
                className={
                  isActive
                    ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs px-2 py-0.5 rounded-xs"
                    : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs px-2 py-0.5 rounded-xs"
                }
              >
                {formatStatusText(row.original.status)}
              </Badge>
            );
          },
          meta: { className: "w-[120px]" },
        }),
        columnHelper.display({
          id: "actions",
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => (
            <div className="flex justify-end pr-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 p-0 rounded-xs border border-slate-200 dark:border-slate-700" aria-label="Actions">
                    <MoreVertical className="w-3.5 h-3.5 text-slate-500" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32 rounded-xs">
                  <DropdownMenuItem
                    onClick={() => {
                      setEditingItem(row.original);
                      setIsModalOpen(true);
                    }}
                    className="cursor-pointer gap-2 text-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setDeletingItem(row.original)}
                    className="cursor-pointer gap-2 text-xs text-rose-600 focus:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ),
          meta: { className: "w-[80px] text-right" },
        }),
      ] as unknown as ColumnDef<typeof stockFeatures, BankAccountItem>[],
    [],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Bank Accounts</span>}
        columns={columns}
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
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> New Bank Account
          </Button>
        }
      />
      <BankAccountModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} item={editingItem} />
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
