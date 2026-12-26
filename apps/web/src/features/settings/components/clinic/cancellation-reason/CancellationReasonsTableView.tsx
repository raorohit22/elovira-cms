/**
 * @file CancellationReasonsTableView.tsx
 * @description Cancellation reasons CRUD table persisted via `/settings/clinic.cancellation_reasons`.
 *
 * @module features/settings/components/clinic/cancellation-reason/CancellationReasonsTableView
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
import { Edit2, MoreVertical, Plus, Trash2 } from "lucide-react";
import type { CancellationReasonMasterItem } from "@elovira/contracts";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { useDomainMasterMutations, useMasterDomainList } from "@/lib/hooks/use-masters";
import type { CancellationReasonItem } from "../../../types/settings";
import { CancellationReasonModal } from "./CancellationReasonModal";
import { formatStatusText } from "@/lib/display-labels";

const columnHelper = createColumnHelper<typeof stockFeatures, CancellationReasonItem>();

export const CancellationReasonsTableView: React.FC = () => {
  const { data: domainReasons = [] } = useMasterDomainList<CancellationReasonMasterItem>(
    "cancellation-reasons",
    "/masters/domain/cancellation-reasons",
  );
  const { create, update, remove } = useDomainMasterMutations<Record<string, unknown>>(
    "cancellation-reasons",
    "/masters/domain/cancellation-reasons",
  );

  const reasons = useMemo<CancellationReasonItem[]>(
    () =>
      domainReasons.map((r) => ({
        id: r.id,
        reason: r.reason,
        createdOn: r.createdOn || "—",
        isRequired: r.isRequired,
        status: r.status === "Inactive" ? "Inactive" : "Active",
      })),
    [domainReasons],
  );

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CancellationReasonItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CancellationReasonItem | null>(null);

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    try {
      await remove.mutateAsync(deletingItem.id);
      toast.success("Cancellation reason deleted");
      setDeletingItem(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Cannot delete cancellation reason");
    }
  };

  const handleSave = async (
    data: { reason: string; isRequired: boolean; status: "Active" | "Inactive" },
    id?: string,
  ) => {
    try {
      if (id) {
        await update.mutateAsync({
          id,
          payload: { reason: data.reason, isRequired: data.isRequired, status: data.status },
        });
        toast.success("Cancellation reason updated");
      } else {
        await create.mutateAsync({ reason: data.reason, isRequired: data.isRequired, status: data.status });
        toast.success("Cancellation reason added");
      }
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to save cancellation reason");
    }
  };

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("reason", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Reason" />,
          cell: ({ row }) => <span className="font-medium text-slate-800 dark:text-slate-200">{row.original.reason}</span>,
          meta: { className: "min-w-[220px]" },
        }),
        columnHelper.accessor("createdOn", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Date" />,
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
      ] as unknown as ColumnDef<typeof stockFeatures, CancellationReasonItem>[],
    [],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Cancellation Reasons</span>}
        columns={columns}
        data={reasons}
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
            <Plus className="w-3.5 h-3.5" /> New Cancellation Reason
          </Button>
        }
      />
      <CancellationReasonModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} item={editingItem} />
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete this cancellation reason?"
      />
    </div>
  );
};
