/**
 * @file CustomFieldsTableView.tsx
 * @description Custom fields table and management view matching custom-fields-settings.html.
 * Uses enterprise TanStack DataTable, add/edit modal, required toggle, and delete confirmation.
 *
 * @module features/settings/components/app/custom-fields/CustomFieldsTableView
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
import { Switch } from "@/components/ui/switch";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { CustomFieldModal } from "./CustomFieldModal";
import { INITIAL_CUSTOM_FIELDS } from "../../../data/mock-settings-data";
import type { CustomFieldItem } from "../../../types/settings";

export const CustomFieldsTableView: React.FC = () => {
  const [fields, setFields] = useState<CustomFieldItem[]>(INITIAL_CUSTOM_FIELDS);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CustomFieldItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CustomFieldItem | null>(null);

  /** Open add modal */
  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  /** Open edit modal */
  const handleEdit = (item: CustomFieldItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  /** Open delete confirmation */
  const handleDelete = (item: CustomFieldItem) => {
    setDeletingItem(item);
  };

  /** Remove custom field from list */
  const handleConfirmDelete = () => {
    if (deletingItem) {
      setFields((prev) => prev.filter((f) => f.id !== deletingItem.id));
      setDeletingItem(null);
    }
  };

  /** Toggle required status directly from table row */
  const handleToggleRequired = (id: string, isRequired: boolean) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isRequired } : f))
    );
  };

  /** Save new or updated custom field */
  const handleSave = (
    data: {
      module: "Patient" | "Staff" | "Appointment" | "Billing";
      type: "Text" | "Number" | "Password" | "File" | "Select";
      label: string;
      defaultValue: string;
      isRequired: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => {
    if (id) {
      setFields((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...data } : item
        )
      );
    } else {
      const newItem: CustomFieldItem = {
        id: `cf-${Date.now()}`,
        ...data,
      };
      setFields((prev) => [newItem, ...prev]);
    }
  };

  const columnHelper = createColumnHelper<typeof stockFeatures, CustomFieldItem>();

  const columns = useMemo(
    () => [
      // Module Column
      columnHelper.accessor("module", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Module" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {row.original.module}
          </span>
        ),
        meta: { className: "w-[140px]" },
      }),

      // Label Column
      columnHelper.accessor("label", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Label" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-700 dark:text-slate-300">
            {row.original.label}
          </span>
        ),
        meta: { className: "min-w-[180px]" },
      }),

      // Type Column
      columnHelper.accessor("type", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Type" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.type}
          </span>
        ),
        meta: { className: "w-[120px]" },
      }),

      // Default Value Column
      columnHelper.accessor("defaultValue", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Default Value" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.defaultValue || "—"}
          </span>
        ),
        meta: { className: "w-[150px]" },
      }),

      // Required Switch Column
      columnHelper.accessor("isRequired", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Required" />
        ),
        cell: ({ row }) => (
          <Switch
            checked={row.original.isRequired}
            onCheckedChange={(checked) =>
              handleToggleRequired(row.original.id, checked)
            }
            aria-label={`Toggle required for ${row.original.label}`}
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
            Custom Fields
          </span>
        }
        columns={columns as any}
        data={fields}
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
            New Custom Field
          </Button>
        }
      />

      <CustomFieldModal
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
        description="Are you sure want to delete this custom field?"
      />
    </div>
  );
};
