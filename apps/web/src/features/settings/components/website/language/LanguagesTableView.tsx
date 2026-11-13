/**
 * @file LanguagesTableView.tsx
 * @description System languages table view matching language-settings.html.
 * Uses enterprise TanStack DataTable, RTL switches, default radio/switch, and add/edit modals.
 *
 * @module features/settings/components/website/language/LanguagesTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Edit2, Trash2, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { LanguageModal } from "./LanguageModal";
import { INITIAL_LANGUAGES } from "../../../data/mock-settings-data";
import type { LanguageItem } from "../../../types/settings";

export const LanguagesTableView: React.FC = () => {
  const [languages, setLanguages] = useState<LanguageItem[]>(INITIAL_LANGUAGES);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LanguageItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<LanguageItem | null>(null);

  /** Open add modal */
  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  /** Open edit modal */
  const handleEdit = (item: LanguageItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  /** Open delete confirmation */
  const handleDelete = (item: LanguageItem) => {
    setDeletingItem(item);
  };

  /** Remove language from list */
  const handleConfirmDelete = () => {
    if (deletingItem) {
      setLanguages((prev) => prev.filter((l) => l.id !== deletingItem.id));
      setDeletingItem(null);
    }
  };

  /** Toggle RTL */
  const handleToggleRtl = (id: string, isRtl: boolean) => {
    setLanguages((prev) =>
      prev.map((l) => (l.id === id ? { ...l, isRtl } : l))
    );
  };

  /** Set default language */
  const handleSetDefault = (id: string) => {
    setLanguages((prev) =>
      prev.map((l) => ({ ...l, isDefault: l.id === id }))
    );
  };

  /** Save new or updated language */
  const handleSave = (
    data: {
      name: string;
      code: string;
      isRtl: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => {
    if (id) {
      setLanguages((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...data } : item
        )
      );
    } else {
      const newItem: LanguageItem = {
        id: `lang-${Date.now()}`,
        name: data.name,
        code: data.code,
        isRtl: data.isRtl,
        isDefault: false,
        status: data.status,
      };
      setLanguages((prev) => [newItem, ...prev]);
    }
  };

  const columnHelper = createColumnHelper<typeof stockFeatures, LanguageItem>();

  const columns = useMemo(
    () => [
      // Language Name Column
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Language" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary shrink-0" />
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {row.original.name}
            </span>
            {row.original.isDefault && (
              <Badge
                variant="outline"
                className="border-primary/40 text-primary bg-primary/10 text-[10px] px-1.5 py-0.5 rounded-xs font-medium ml-1"
              >
                Default
              </Badge>
            )}
          </div>
        ),
        meta: { className: "min-w-[180px]" },
      }),

      // Code Column
      columnHelper.accessor("code", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Code" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-mono text-slate-600 dark:text-slate-400 uppercase">
            {row.original.code}
          </span>
        ),
        meta: { className: "w-[120px]" },
      }),

      // RTL Switch Column
      columnHelper.accessor("isRtl", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="RTL" />
        ),
        cell: ({ row }) => (
          <Switch
            checked={row.original.isRtl}
            onCheckedChange={(checked) =>
              handleToggleRtl(row.original.id, checked)
            }
            aria-label={`Toggle RTL for ${row.original.name}`}
          />
        ),
        meta: { className: "w-[100px]" },
      }),

      // Default Switch Column
      columnHelper.accessor("isDefault", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Default" />
        ),
        cell: ({ row }) => (
          <Switch
            checked={row.original.isDefault}
            onCheckedChange={() => handleSetDefault(row.original.id)}
            disabled={row.original.isDefault}
            aria-label={`Set ${row.original.name} as default`}
          />
        ),
        meta: { className: "w-[100px]" },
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
        meta: { className: "w-[120px]" },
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
                  disabled={row.original.isDefault}
                  className="cursor-pointer gap-2 text-xs text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/40 disabled:opacity-50"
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
            System Languages
          </span>
        }
        columns={columns as any}
        data={languages}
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
            Add New Language
          </Button>
        }
      />

      <LanguageModal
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
        description="Are you sure want to delete this language?"
      />
    </div>
  );
};
