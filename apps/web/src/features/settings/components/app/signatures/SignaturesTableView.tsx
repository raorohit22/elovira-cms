/**
 * @file SignaturesTableView.tsx
 * @description Authorized clinical signatures CRUD table persisted via `/settings/app.signatures`.
 *
 * @module features/settings/components/app/signatures/SignaturesTableView
 */

import React, { useCallback, useMemo, useState } from "react";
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
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import type { SignatureItem } from "../../../types/settings";
import { SignatureModal } from "./SignatureModal";
import { formatStatusText } from "@/lib/display-labels";

const columnHelper = createColumnHelper<typeof stockFeatures, SignatureItem>();

export const SignaturesTableView: React.FC = () => {
  const { data: signatures, save } = useTenantSetting<SignatureItem[]>(
    "app.signatures",
    [],
  );
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SignatureItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<SignatureItem | null>(null);

  const persist = useCallback(
    async (next: SignatureItem[], msg: string) => {
      try {
        await save(next);
        toast.success(msg);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to save signature");
      }
    },
    [save],
  );

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    const next = signatures.filter((s) => s.id !== deletingItem.id);
    setDeletingItem(null);
    void persist(next, "Signature removed");
  };

  const handleSave = (
    data: { name: string; image: string; isDefault: boolean; status: "Active" | "Inactive" },
    id?: string,
  ) => {
    const base = data.isDefault ? signatures.map((s) => ({ ...s, isDefault: false })) : signatures;
    const next = id
      ? base.map((item) => (item.id === id ? { ...item, ...data } : item))
      : [{ id: `sig-${Date.now()}`, ...data }, ...base];
    void persist(next, id ? "Signature updated" : "Signature added");
  };

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("name", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Signature Name" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-800 dark:text-slate-200">{row.original.name}</span>
              {row.original.isDefault && (
                <Badge variant="outline" className="border-primary/40 text-primary bg-primary/10 text-[10px] px-1.5 py-0.5 rounded-xs font-medium">
                  Default
                </Badge>
              )}
            </div>
          ),
          meta: { className: "min-w-[200px]" },
        }),
        columnHelper.accessor("image", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Signature" />,
          cell: ({ row }) => (
            <div className="h-8 flex items-center">
              {row.original.image ? (
                <img
                  src={row.original.image}
                  alt={row.original.name}
                  className="max-h-7 max-w-[120px] object-contain filter dark:invert"
                />
              ) : (
                <span className="italic font-serif text-sm text-slate-600 dark:text-slate-300">
                  {row.original.name}
                </span>
              )}
            </div>
          ),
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
      ] as unknown as ColumnDef<typeof stockFeatures, SignatureItem>[],
    [],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Signatures</span>}
        columns={columns}
        data={signatures}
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
            <Plus className="w-3.5 h-3.5" /> New Signature
          </Button>
        }
      />

      <SignatureModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} item={editingItem} />
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete this signature?"
      />
    </div>
  );
};
