/**
 * @file SystemBackupSettingsView.tsx
 * @description System backup snapshot table wired to `/backup/snapshots`.
 *
 * @module features/settings/components/system-backup/SystemBackupSettingsView
 */

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  Button,
  DataTable,
  DataTableColumnHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { Archive, CheckCircle2, Download, MoreVertical, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";
import type { BackupItem } from "../../types/settings";
import { GenerateBackupModal } from "./GenerateBackupModal";

interface ApiBackupSnapshot {
  id: string;
  name: string;
  type: string;
  sizeBytes: number;
  createdAt: string;
}

function formatByteSize(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`;
}

const columnHelper = createColumnHelper<typeof stockFeatures, BackupItem>();

export const SystemBackupSettingsView: React.FC = () => {
  const qc = useQueryClient();
  const { data: snapshots = [] } = useQuery<ApiBackupSnapshot[]>({
    queryKey: ["backup-snapshots"],
    queryFn: () => apiClient.get<ApiBackupSnapshot[]>("/backup/snapshots"),
  });

  const backups = useMemo<BackupItem[]>(
    () =>
      snapshots.map((snap) => ({
        id: snap.id,
        name: snap.name,
        size: formatByteSize(snap.sizeBytes),
        createdOn: snap.createdAt
          ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(
              new Date(snap.createdAt),
            )
          : "—",
      })),
    [snapshots],
  );

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<BackupItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const generateMutation = useMutation({
    mutationFn: () => {
      const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      return apiClient.post<ApiBackupSnapshot>("/backup/snapshots", {
        name: `elovira_system_${stamp}.sql`,
        type: "incremental",
        encrypt: true,
      });
    },
    onSuccess: (created) => {
      void qc.invalidateQueries({ queryKey: ["backup-snapshots"] });
      setIsGenerateModalOpen(false);
      setFeedback(`Backup snapshot ${created.name} created (${formatByteSize(created.sizeBytes)}).`);
      toast.success("System backup snapshot created");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to generate backup"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/backup/snapshots/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["backup-snapshots"] });
      setDeletingItem(null);
      toast.success("Backup snapshot deleted");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Failed to delete backup"),
  });

  const handleDownload = async (item: BackupItem) => {
    try {
      await downloadProtectedFile(
        `/backup/snapshots/${item.id}/download`,
        item.name.endsWith(".sql") ? item.name : `${item.name}.sql`,
      );
      toast.success(`Downloaded ${item.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Snapshot archive not present on disk");
    }
  };

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("name", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <Archive className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs sm:max-w-md">
                {row.original.name}
              </span>
            </div>
          ),
          meta: { className: "min-w-[260px]" },
        }),
        columnHelper.accessor("size", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Size" />,
          cell: ({ row }) => <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{row.original.size}</span>,
          meta: { className: "w-[140px]" },
        }),
        columnHelper.accessor("createdOn", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Created On" />,
          cell: ({ row }) => <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{row.original.createdOn}</span>,
          meta: { className: "w-[160px]" },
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
                  <DropdownMenuItem onClick={() => void handleDownload(row.original)} className="cursor-pointer gap-2 text-xs">
                    <Download className="w-3.5 h-3.5 text-slate-500" /> Download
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
      ] as unknown as ColumnDef<typeof stockFeatures, BackupItem>[],
    [],
  );

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">System Snapshots</span>}
        columns={columns}
        data={backups}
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
            onClick={() => setIsGenerateModalOpen(true)}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Generate Backup
          </Button>
        }
      />

      <GenerateBackupModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        onConfirm={() => generateMutation.mutate()}
        isGenerating={generateMutation.isPending}
      />
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.id)}
        title="Delete Confirmation"
        description="Are you sure want to delete this backup snapshot?"
      />
    </div>
  );
};
