/**
 * @file BlogCategoriesTableView.tsx
 * @description Blog categories table view with CRUD actions matching blog-categories.html.
 *
 * @module features/blogs/components/categories/BlogCategoriesTableView
 */

import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
  Button,
  Badge,
  DataTable,
  DataTableColumnHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { Plus, MoreVertical, Edit2, Trash2 } from "lucide-react";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { BlogCategoryModal } from "./BlogCategoryModal";
import { useCmsBlogCategories } from "@/lib/hooks/use-cms-support";
import type { BlogCategory } from "../../types/blog";

export const BlogCategoriesTableView: React.FC = () => {
  const { query, create, update, remove } = useCmsBlogCategories();
  const categories = query.data ?? [];
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BlogCategory | null>(null);
  const [deletingItem, setDeletingItem] = useState<BlogCategory | null>(null);

  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item: BlogCategory) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = (item: BlogCategory) => {
    setDeletingItem(item);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    try {
      await remove.mutateAsync(deletingItem.id);
      toast.success("Blog category deleted");
      setDeletingItem(null);
    } catch {
      toast.error("Failed to delete blog category");
    }
  };

  const handleSave = async (data: { name: string; status: "Active" | "Inactive" }) => {
    try {
      if (editingItem) {
        await update.mutateAsync({ id: editingItem.id, ...data });
        toast.success("Blog category updated");
      } else {
        await create.mutateAsync(data);
        toast.success("Blog category created");
      }
    } catch {
      toast.error("Failed to save blog category");
    }
  };

  const columnHelper = createColumnHelper<typeof stockFeatures, BlogCategory>();

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Categories" />
        ),
        cell: (info) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("createdOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Date" />
        ),
        cell: (info) => (
          <span className="text-slate-600 dark:text-slate-300 text-xs">
            {info.getValue() || (info.row.original as unknown as { createdAt?: string }).createdAt || "—"}
          </span>
        ),
      }),
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: (info) => {
          const isActive = info.getValue() === "Active";
          return (
            <Badge
              variant="outline"
              className={
                isActive
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 text-[11px] rounded-xs font-medium"
                  : "bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-300 dark:border-slate-700 text-[11px] rounded-xs font-medium"
              }
            >
              {info.getValue()}
            </Badge>
          );
        },
      }),
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32 rounded-xs">
                  <DropdownMenuItem
                    onClick={() => handleEdit(item)}
                    className="text-xs cursor-pointer flex items-center gap-2"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleDelete(item)}
                    className="text-xs cursor-pointer flex items-center gap-2 text-rose-600 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <div className="space-y-4">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Blog Categories
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage medical topics and specialties taxonomy for clinical articles
          </p>
        </div>
        <Button
          onClick={handleAddNew}
          size="sm"
          className="rounded-sm bg-primary text-white flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-4 h-4" /> Add New Categories
        </Button>
      </div>

      {/* DataTable Container */}
      <DataTable
        tableName={
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Categories List
          </span>
        }
        columns={columns as any}
        data={categories}
        sorting={sorting}
        setSorting={setSorting}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
      />

      {/* Add / Edit Category Modal */}
      <BlogCategoryModal
        isOpen={isModalOpen}
        category={editingItem}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        description={`Are you sure you want to delete "${deletingItem?.name}"? Existing articles in this category will become uncategorized.`}
      />
    </div>
  );
};
