/**
 * @file SitemapSettingsView.tsx
 * @description XML sitemap registry persisted via `/settings/system.sitemap`.
 *
 * @module features/settings/components/sitemap/SitemapSettingsView
 */

import React, { useMemo, useState } from "react";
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
import { Edit2, FileCode, Globe, MoreVertical, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import type { SitemapItem } from "../../types/settings";
import { GenerateSitemapModal } from "./GenerateSitemapModal";

const columnHelper = createColumnHelper<typeof stockFeatures, SitemapItem>();

export const SitemapSettingsView: React.FC = () => {
  const { data: sitemaps, save } = useTenantSetting<SitemapItem[]>("system.sitemap", []);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SitemapItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<SitemapItem | null>(null);

  const persist = async (next: SitemapItem[], msg: string) => {
    try {
      await save(next);
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save sitemap registry");
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    const next = sitemaps.filter((s) => s.id !== deletingItem.id);
    setDeletingItem(null);
    void persist(next, "Sitemap entry deleted");
  };

  const handleSave = (url: string, id?: string) => {
    const slug = url.replace(/^https?:\/\//i, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
    const next = id
      ? sitemaps.map((s) => (s.id === id ? { ...s, url } : s))
      : [
          {
            id: `sm-${Date.now()}`,
            url,
            filename: `sitemap-${slug || sitemaps.length + 1}.xml`,
            lastGenerated: new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(
              new Date(),
            ),
            pagesCount: 1,
          },
          ...sitemaps,
        ];
    void persist(next, id ? "Sitemap URL updated" : "Sitemap generated");
  };

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("url", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="URL" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs sm:max-w-md">
                {row.original.url}
              </span>
            </div>
          ),
          meta: { className: "min-w-[240px]" },
        }),
        columnHelper.accessor("filename", {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Filename" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{row.original.filename}</span>
            </div>
          ),
          meta: { className: "w-[240px]" },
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
      ] as unknown as ColumnDef<typeof stockFeatures, SitemapItem>[],
    [],
  );

  return (
    <div className="space-y-4">
      <DataTable
        tableName={<span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Generated Sitemaps</span>}
        columns={columns}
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
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Generate Sitemap
          </Button>
        }
      />
      <GenerateSitemapModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} item={editingItem} />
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
