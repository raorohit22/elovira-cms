/**
 * @file PaymentMethodsTableView.tsx
 * @description Accepted payment methods CRUD table persisted via `/settings/finance.payment_methods`.
 *
 * @module features/settings/components/finance/payment-methods/PaymentMethodsTableView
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
import { CreditCard, Edit2, MoreVertical, Plus, Trash2 } from "lucide-react";
import type { PaymentMethodMasterItem } from "@elovira/contracts";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { useDomainMasterMutations, useMasterDomainList } from "@/lib/hooks/use-masters";
import type { PaymentMethodItem } from "../../../types/settings";
import { PaymentMethodModal } from "./PaymentMethodModal";
import { formatStatusText } from "@/lib/display-labels";

const columnHelper = createColumnHelper<typeof stockFeatures, PaymentMethodItem>();

export const PaymentMethodsTableView: React.FC = () => {
  const { data: domainMethods = [] } = useMasterDomainList<PaymentMethodMasterItem>(
    "payment-methods",
    "/masters/domain/payment-methods",
  );
  const { create, update, remove } = useDomainMasterMutations<Record<string, unknown>>(
    "payment-methods",
    "/masters/domain/payment-methods",
  );

  const methods = useMemo<PaymentMethodItem[]>(
    () =>
      domainMethods.map((m) => ({
        id: m.id,
        name: m.name,
        createdOn: m.createdOn || "—",
        status: m.status === "Inactive" ? "Inactive" : "Active",
      })),
    [domainMethods],
  );

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PaymentMethodItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<PaymentMethodItem | null>(null);

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    try {
      await remove.mutateAsync(deletingItem.id);
      toast.success("Payment method deleted");
      setDeletingItem(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Cannot delete payment method");
    }
  };

  const handleSave = async (data: { name: string; status: "Active" | "Inactive" }, id?: string) => {
    try {
      if (id) {
        await update.mutateAsync({ id, payload: { name: data.name, status: data.status } });
        toast.success("Payment method updated");
      } else {
        await create.mutateAsync({ name: data.name, status: data.status });
        toast.success("Payment method added");
      }
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to save payment method");
    }
  };

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("name", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <CreditCard className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="font-medium text-slate-800 dark:text-slate-200">{row.original.name}</span>
            </div>
          ),
          meta: { className: "min-w-[200px]" },
        }),
        columnHelper.accessor("createdOn", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Created On" />,
          cell: ({ row }) => <span className="text-xs text-slate-600 dark:text-slate-400">{row.original.createdOn || "—"}</span>,
          meta: { className: "w-[180px]" },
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
          meta: { className: "w-[140px]" },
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
      ] as unknown as ColumnDef<typeof stockFeatures, PaymentMethodItem>[],
    [],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Payment Methods</span>}
        columns={columns}
        data={methods}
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
            <Plus className="w-3.5 h-3.5" /> New Payment Method
          </Button>
        }
      />
      <PaymentMethodModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} item={editingItem} />
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete this payment method?"
      />
    </div>
  );
};
