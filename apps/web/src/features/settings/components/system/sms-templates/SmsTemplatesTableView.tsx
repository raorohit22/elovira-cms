/**
 * @file SmsTemplatesTableView.tsx
 * @description SMS templates table view matching sms-templates-settings.html.
 * Uses enterprise TanStack DataTable with sorting, filtering, and CRUD modals.
 *
 * @module features/settings/components/system/sms-templates/SmsTemplatesTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Edit2, Trash2, Copy, MessageSquare } from "lucide-react";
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
import { SmsTemplateModal } from "./SmsTemplateModal";
import { INITIAL_SMS_TEMPLATES } from "../../../data/mock-settings-data";
import type { SmsTemplateItem } from "../../../types/settings";

export const SmsTemplatesTableView: React.FC = () => {
  const [templates, setTemplates] = useState<SmsTemplateItem[]>(INITIAL_SMS_TEMPLATES);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SmsTemplateItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<SmsTemplateItem | null>(null);

  /** Open add modal */
  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  /** Open edit modal for selected template */
  const handleEdit = (item: SmsTemplateItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  /** Clone a template as a new entry */
  const handleClone = (item: SmsTemplateItem) => {
    const cloned: SmsTemplateItem = {
      id: `st-${Date.now()}`,
      templateName: `${item.templateName} (Copy)`,
      createdOn: new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date()),
      status: item.status,
    };
    setTemplates((prev) => [cloned, ...prev]);
  };

  /** Open delete confirmation */
  const handleDelete = (item: SmsTemplateItem) => {
    setDeletingItem(item);
  };

  /** Remove template after confirmation */
  const handleConfirmDelete = () => {
    if (deletingItem) {
      setTemplates((prev) => prev.filter((t) => t.id !== deletingItem.id));
      setDeletingItem(null);
    }
  };

  /** Save new or updated template */
  const handleSave = (
    data: { templateName: string; status: "Active" | "Inactive" },
    id?: string
  ) => {
    if (id) {
      setTemplates((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, templateName: data.templateName, status: data.status }
            : item
        )
      );
    } else {
      const newItem: SmsTemplateItem = {
        id: `st-${Date.now()}`,
        templateName: data.templateName,
        createdOn: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
        status: data.status,
      };
      setTemplates((prev) => [newItem, ...prev]);
    }
  };

  const columnHelper = createColumnHelper<typeof stockFeatures, SmsTemplateItem>();

  const columns = useMemo(
    () => [
      // Template Name column
      columnHelper.accessor("templateName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Template Name" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <MessageSquare className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {row.original.templateName}
            </span>
          </div>
        ),
        meta: { className: "min-w-[200px]" },
      }),

      // Created On column
      columnHelper.accessor("createdOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.createdOn}
          </span>
        ),
        meta: { className: "w-[180px]" },
      }),

      // Status column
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

      // Actions column with Edit, Clone, Delete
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
                  onClick={() => handleClone(row.original)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  Clone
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
            SMS Templates
          </span>
        }
        columns={columns as any}
        data={templates}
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
            New Template
          </Button>
        }
      />

      <SmsTemplateModal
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
        description="Are you sure want to delete this SMS template?"
      />
    </div>
  );
};
