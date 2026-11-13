/**
 * @file SitemapSettingsView.tsx
 * @description Sitemap configuration table and management view matching sitemap-settings.html.
 *
 * Implements:
 * - Enterprise TanStack Data Table via @/components/ui/data-table primitives
 * - Full multi-column sorting, global text filtering, and pagination controls
 * - Contextual dropdown actions for editing and deleting sitemaps
 * - Interactive generation and deletion modals with instant state synchronization
 * - Follows enterprise token standards (rounded-xs, shadow-xs)
 *
 * @module features/settings/components/sitemap/SitemapSettingsView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Plus, MoreVertical, Edit2, Trash2, Globe, FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { GenerateSitemapModal } from "./GenerateSitemapModal";
import { INITIAL_SITEMAPS } from "../../data/mock-settings-data";
import type { SitemapItem } from "../../types/settings";

export const SitemapSettingsView: React.FC = () => {
  const [sitemaps, setSitemaps] = useState<SitemapItem[]>(INITIAL_SITEMAPS);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SitemapItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<SitemapItem | null>(null);

  // Open modal to generate a new sitemap
  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  // Open modal to edit existing sitemap
  const handleEdit = (item: SitemapItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  // Open delete modal
  const handleDelete = (item: SitemapItem) => {
    setDeletingItem(item);
  };

  // Confirm delete sitemap
  const handleConfirmDelete = () => {
    if (deletingItem) {
      setSitemaps((prev) => prev.filter((s) => s.id !== deletingItem.id));
      setDeletingItem(null);
    }
  };

  // Save new or updated sitemap
  const handleSave = (url: string, id?: string) => {
    if (id) {
      setSitemaps((prev) =>
        prev.map((s) => (s.id === id ? { ...s, url } : s))
      );
    } else {
      const randomSuffix = Math.floor(10000000 + Math.random() * 90000000);
      const newSitemap: SitemapItem = {
        id: `site-${Date.now()}`,
        url,
        filename: `sitemap${randomSuffix}.xml`,
        lastGenerated: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
        pagesCount: Math.floor(Math.random() * 80) + 10,
      };
      setSitemaps((prev) => [newSitemap, ...prev]);
    }
  };

  const columnHelper =
    createColumnHelper<typeof stockFeatures, SitemapItem>();

  const columns = useMemo(
    () => [
      // URL Column
      columnHelper.accessor("url", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="URL" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs sm:max-w-md">
              {row.original.url}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[240px]",
        },
      }),

      // Filename Column
      columnHelper.accessor("filename", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Filename" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <FileCode className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
              {row.original.filename}
            </span>
          </div>
        ),
        meta: {
          className: "w-[240px]",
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
        meta: {
          className: "w-[80px] text-right",
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <div className="space-y-4">
      {/* TanStack Enterprise Data Table */}
      <DataTable
        tableName={
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Generated Sitemaps
          </span>
        }
        columns={columns as any}
        data={sitemaps}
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
            Generate Sitemap
          </Button>
        }
      />

      {/* Add / Edit Sitemap Modal */}
      <GenerateSitemapModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        item={editingItem}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete this sitemap?"
      />
    </div>
  );
};
