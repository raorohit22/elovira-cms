/**
 * @file SignaturesTableView.tsx
 * @description Signatures table and CRUD view matching signatures-settings.html.
 * Uses enterprise TanStack DataTable, add/edit modal with default designation, and delete confirmation.
 *
 * @module features/settings/components/app/signatures/SignaturesTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Edit2, Trash2 } from "lucide-react";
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
import { SignatureModal } from "./SignatureModal";
import { INITIAL_SIGNATURES } from "../../../data/mock-settings-data";
import type { SignatureItem } from "../../../types/settings";

export const SignaturesTableView: React.FC = () => {
  const [signatures, setSignatures] = useState<SignatureItem[]>(INITIAL_SIGNATURES);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SignatureItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<SignatureItem | null>(null);

  /** Open add modal */
  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  /** Open edit modal */
  const handleEdit = (item: SignatureItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  /** Open delete confirmation */
  const handleDelete = (item: SignatureItem) => {
    setDeletingItem(item);
  };

  /** Remove signature from list */
  const handleConfirmDelete = () => {
    if (deletingItem) {
      setSignatures((prev) => prev.filter((s) => s.id !== deletingItem.id));
      setDeletingItem(null);
    }
  };

  /** Save new or updated signature */
  const handleSave = (
    data: {
      name: string;
      image: string;
      isDefault: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => {
    if (id) {
      setSignatures((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              name: data.name,
              isDefault: data.isDefault,
              status: data.status,
            };
          }
          // If this one is set as default, unset default on others
          return data.isDefault ? { ...item, isDefault: false } : item;
        })
      );
    } else {
      const newItem: SignatureItem = {
        id: `sig-${Date.now()}`,
        name: data.name,
        image: data.image,
        isDefault: data.isDefault,
        status: data.status,
      };
      setSignatures((prev) => [
        newItem,
        ...(data.isDefault ? prev.map((s) => ({ ...s, isDefault: false })) : prev),
      ]);
    }
  };

  const columnHelper = createColumnHelper<typeof stockFeatures, SignatureItem>();

  const columns = useMemo(
    () => [
      // Signature Name Column
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Signature Name" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {row.original.name}
            </span>
            {row.original.isDefault && (
              <Badge
                variant="outline"
                className="border-primary/40 text-primary bg-primary/10 text-[10px] px-1.5 py-0.5 rounded-xs font-medium"
              >
                Default
              </Badge>
            )}
          </div>
        ),
        meta: { className: "min-w-[200px]" },
      }),

      // Signature Image Column
      columnHelper.accessor("image", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Signature" />
        ),
        cell: ({ row }) => (
          <div className="h-8 flex items-center">
            <img
              src={row.original.image}
              alt={row.original.name}
              className="max-h-7 max-w-[120px] object-contain filter dark:invert"
            />
          </div>
        ),
        meta: { className: "w-[180px]" },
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
        meta: { className: "w-[140px]" },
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
        meta: { className: "w-[80px] text-right" },
      }),
    ],
    [columnHelper]
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Signatures
          </span>
        }
        columns={columns as any}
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
            onClick={handleAddNew}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            New Signature
          </Button>
        }
      />

      <SignatureModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        item={editingItem}
      />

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
