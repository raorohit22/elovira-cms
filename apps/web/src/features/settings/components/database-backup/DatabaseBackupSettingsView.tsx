/**
 * @file DatabaseBackupSettingsView.tsx
 * @description Database backup management table view wired to live /backup/snapshots API endpoints.
 * @module features/settings/components/database-backup/DatabaseBackupSettingsView
 */

import React, { useCallback, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Database,
  Download,
  MoreVertical,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  createColumnHelper,
  DataTable,
  DataTableColumnHeader,
  stockFeatures,
  type ColumnFiltersState,
  type SortingState,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";
import type { BackupItem } from "../../types/settings";
import { GenerateDatabaseBackupModal } from "./GenerateDatabaseBackupModal";

interface ApiBackupSnapshot {
  id: string;
  name: string;
  type: string;
  status: string;
  sizeBytes: number;
  createdAt: string;
}

function formatByteSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export const DatabaseBackupSettingsView: React.FC = () => {
  const qc = useQueryClient();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<BackupItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  }, []);

  const { data: snapshots = [] } = useQuery<ApiBackupSnapshot[]>({
    queryKey: ["backup-snapshots"],
    queryFn: () => apiClient.get<ApiBackupSnapshot[]>("/backup/snapshots"),
  });

  const backups: BackupItem[] = useMemo(
    () =>
      snapshots.map((snap) => ({
        id: snap.id,
        name: snap.name,
        size: formatByteSize(snap.sizeBytes),
        createdOn: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date(snap.createdAt)),
        status: snap.status,
      })),
    [snapshots],
  );

  const generateMutation = useMutation({
    mutationFn: () => {
      const now = new Date();
      const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      return apiClient.post<ApiBackupSnapshot>("/backup/snapshots", {
        name: `elovira_cms_${dateStr}.sql`,
        type: "full",
        encrypt: true,
      });
    },
    onSuccess: (created) => {
      setIsGenerateModalOpen(false);
      qc.invalidateQueries({ queryKey: ["backup-snapshots"] });
      notify(`Snapshot ${created.name} (${formatByteSize(created.sizeBytes)}) generated.`);
    },
    onError: (err: { message?: string | string[] }) => {
      const msg = Array.isArray(err?.message) ? err.message.join(", ") : err?.message || "Backup failed";
      notify(`Backup error: ${msg}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/backup/snapshots/${id}`),
    onSuccess: () => {
      setDeletingItem(null);
      qc.invalidateQueries({ queryKey: ["backup-snapshots"] });
      notify("Database backup snapshot deleted.");
    },
  });

  const verifySnapshot = useCallback(async (item: BackupItem) => {
    await apiClient.post(`/backup/snapshots/${item.id}/verify`, {});
    qc.invalidateQueries({ queryKey: ["backup-snapshots"] });
    notify(`Verified cryptographic SHA-256 checksum for ${item.name}.`);
  }, [notify, qc]);

  const simulateRestore = useCallback(async (item: BackupItem) => {
    const res = await apiClient.post<{ tablesRestored?: number; scratchDatabase?: string }>(
      `/backup/snapshots/${item.id}/simulate-restore`,
      { forceLiveDrill: true },
    );
    notify(
      `Restore rehearsal verified (${res.tablesRestored ?? 0} tables into ${res.scratchDatabase || "scratch DB"}).`,
    );
  }, [notify]);

  const handleDownload = useCallback(async (item: BackupItem) => {
    await downloadProtectedFile(
      `/backup/snapshots/${item.id}/download`,
      item.name.endsWith(".sql") ? item.name : `${item.name}.sql`,
    );
    notify(`Downloaded ${item.name}.`);
  }, [notify]);

  const columnHelper = createColumnHelper<typeof stockFeatures, BackupItem>();

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs sm:max-w-md">
              {row.original.name}
            </span>
          </div>
        ),
        meta: { className: "min-w-[260px]" },
      }),
      columnHelper.accessor("size", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Size" />,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            {row.original.size}
          </span>
        ),
        meta: { className: "w-[140px]" },
      }),
      columnHelper.accessor("createdOn", {
        header: ({ column }) => <DataTableColumnHeader column={column} title="Created On" />,
        cell: ({ row }) => (
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {row.original.createdOn}
          </span>
        ),
        meta: { className: "w-[160px]" },
      }),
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
              <DropdownMenuContent align="end" className="w-40 rounded-xs">
                <DropdownMenuItem
                  onClick={() => handleDownload(row.original)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  Download
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => verifySnapshot(row.original)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Verify Checksum
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => simulateRestore(row.original)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-sky-600" />
                  Test Restore
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setDeletingItem(row.original)}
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
    [columnHelper, handleDownload, simulateRestore, verifySnapshot],
  );

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <DataTable
        tableName={
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Database SQL Snapshots
          </span>
        }
        columns={columns as never}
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
            <Plus className="w-3.5 h-3.5" />
            Generate Backup
          </Button>
        }
      />

      <GenerateDatabaseBackupModal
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
        description="Are you sure you want to delete this database backup snapshot?"
      />
    </div>
  );
};
