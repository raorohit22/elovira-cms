/**
 * @file SystemBackupSettingsView.tsx
 * @description System backup management table view matching system-backup-settings.html.
 *
 * Implements:
 * - Enterprise TanStack Data Table via @/components/ui/data-table primitives
 * - Sorting across backup names, sizes, and creation dates
 * - Generate backup workflow with confirmation modal and simulated generation
 * - Download and delete actions via dropdown menus
 * - Standardized enterprise styling tokens (rounded-xs, shadow-xs)
 *
 * @module features/settings/components/system-backup/SystemBackupSettingsView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Download, Trash2, Archive, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { GenerateBackupModal } from "./GenerateBackupModal";
import { INITIAL_SYSTEM_BACKUPS } from "../../data/mock-settings-data";
import type { BackupItem } from "../../types/settings";

export const SystemBackupSettingsView: React.FC = () => {
  const [backups, setBackups] = useState<BackupItem[]>(INITIAL_SYSTEM_BACKUPS);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [deletingItem, setDeletingItem] = useState<BackupItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Generate new system backup handler
  const handleConfirmGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const now = new Date();
      const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      const newBackup: BackupItem = {
        id: `sys-${Date.now()}`,
        name: `system_backup_${dateStr}.zip`,
        size: "156.4 MB",
        createdOn: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(now),
      };

      setBackups((prev) => [newBackup, ...prev]);
      setIsGenerating(false);
      setIsGenerateModalOpen(false);
      setFeedback("System backup created successfully!");
      setTimeout(() => setFeedback(null), 3500);
    }, 1000);
  };

  // Download backup
  const handleDownload = (item: BackupItem) => {
    setFeedback(`Downloading ${item.name}...`);
    setTimeout(() => setFeedback(null), 2500);
  };

  // Delete backup
  const handleConfirmDelete = () => {
    if (deletingItem) {
      setBackups((prev) => prev.filter((b) => b.id !== deletingItem.id));
      setDeletingItem(null);
      setFeedback("Backup deleted successfully");
      setTimeout(() => setFeedback(null), 2500);
    }
  };

  const columnHelper =
    createColumnHelper<typeof stockFeatures, BackupItem>();

  const columns = useMemo(
    () => [
      // Name Column
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Archive className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs sm:max-w-md">
              {row.original.name}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[260px]",
        },
      }),

      // Size Column
      columnHelper.accessor("size", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Size" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            {row.original.size}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Created On Column
      columnHelper.accessor("createdOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {row.original.createdOn}
          </span>
        ),
        meta: {
          className: "w-[160px]",
        },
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
                  onClick={() => handleDownload(row.original)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  Download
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
        meta: {
          className: "w-[80px] text-right",
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <div className="space-y-4">
      {/* Toast Feedback Banner */}
      {feedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xs flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* TanStack Enterprise Data Table */}
      <DataTable
        tableName={
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            System File Backups
          </span>
        }
        columns={columns as any}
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

      {/* Generate Backup Modal */}
      <GenerateBackupModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        onConfirm={handleConfirmGenerate}
        isGenerating={isGenerating}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete this backup file?"
      />
    </div>
  );
};
