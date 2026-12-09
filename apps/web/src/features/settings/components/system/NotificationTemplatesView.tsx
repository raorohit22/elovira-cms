/**
 * @file NotificationTemplatesView.tsx
 * @description Shared CRUD table for Email & SMS notification templates backed by PostgreSQL `/notifications/templates`.
 *
 * @module features/settings/components/system/NotificationTemplatesView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
} from "@elovira/ui";
import { Copy, Edit2, FileText, MessageSquare, MoreVertical, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient } from "@/lib/api-client";
import {
  NotificationTemplateModal,
  type NotificationTemplateFormData,
  type NotificationTemplateRow,
} from "./NotificationTemplateModal";

const columnHelper = createColumnHelper<typeof stockFeatures, NotificationTemplateRow>();

interface NotificationTemplatesViewProps {
  channel: "email" | "sms";
}

export const NotificationTemplatesView: React.FC<NotificationTemplatesViewProps> = ({ channel }) => {
  const qc = useQueryClient();
  const queryKey = ["notifications", "templates", channel];

  const { data: templates = [] } = useQuery<NotificationTemplateRow[]>({
    queryKey,
    queryFn: () => apiClient.get<NotificationTemplateRow[]>(`/notifications/templates?channel=${channel}`),
  });

  const saveMutation = useMutation({
    mutationFn: ({ data, id }: { data: NotificationTemplateFormData; id?: string }) =>
      id
        ? apiClient.patch(`/notifications/templates/${id}`, data)
        : apiClient.post("/notifications/templates", { ...data, channel }),
    onSuccess: (_res, vars) => {
      void qc.invalidateQueries({ queryKey });
      toast.success(vars.id ? "Template updated" : "Template created");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to save template"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/notifications/templates/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey });
      setDeletingItem(null);
      toast.success("Template deleted");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to delete template"),
  });

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NotificationTemplateRow | null>(null);
  const [deletingItem, setDeletingItem] = useState<NotificationTemplateRow | null>(null);

  const Icon = channel === "email" ? FileText : MessageSquare;

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("name", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Template Name" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="font-medium text-slate-800 dark:text-slate-200">{row.original.name}</span>
            </div>
          ),
          meta: { className: "min-w-[200px]" },
        }),
        columnHelper.accessor("updatedAt", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Updated On" />,
          cell: ({ row }) => (
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {row.original.updatedAt
                ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(
                    new Date(row.original.updatedAt),
                  )
                : "—"}
            </span>
          ),
          meta: { className: "w-[160px]" },
        }),
        columnHelper.accessor("isActive", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
          cell: ({ row }) => {
            const isActive = row.original.isActive !== false;
            return (
              <Badge
                variant="outline"
                className={
                  isActive
                    ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs px-2 py-0.5 rounded-xs"
                    : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs px-2 py-0.5 rounded-xs"
                }
              >
                {isActive ? "Active" : "Inactive"}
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
                <DropdownMenuContent align="end" className="w-36 rounded-xs">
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
                    onClick={() =>
                      saveMutation.mutate({
                        data: {
                          name: `${row.original.name} (Copy ${Date.now() % 1000})`,
                          subjectTemplate: row.original.subjectTemplate,
                          bodyTemplate: row.original.bodyTemplate,
                          variables: row.original.variables || [],
                          isActive: row.original.isActive !== false,
                        },
                      })
                    }
                    className="cursor-pointer gap-2 text-xs"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-500" /> Clone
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
      ] as unknown as ColumnDef<typeof stockFeatures, NotificationTemplateRow>[],
    [Icon, saveMutation],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {channel === "email" ? "Email Templates" : "SMS Templates"}
          </span>
        }
        columns={columns}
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
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> New Template
          </Button>
        }
      />

      <NotificationTemplateModal
        isOpen={isModalOpen}
        channel={channel}
        item={editingItem}
        onClose={() => setIsModalOpen(false)}
        onSave={(data, id) => saveMutation.mutate({ data, id })}
      />
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.id)}
        title="Delete Confirmation"
        description={`Are you sure want to delete this ${channel.toUpperCase()} template?`}
      />
    </div>
  );
};
