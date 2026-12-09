/**
 * @file BlogCommentsTableView.tsx
 * @description Blog reader comments moderation table view matching blog-comments.html.
 *
 * @module features/blogs/components/comments/BlogCommentsTableView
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
import { Trash2, ChevronDown } from "lucide-react";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { useCmsBlogComments } from "@/lib/hooks/use-cms-support";
import type { BlogComment } from "../../types/blog";

export const BlogCommentsTableView: React.FC = () => {
  const { query, update, remove } = useCmsBlogComments();
  const comments = query.data ?? [];
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [deletingComment, setDeletingComment] = useState<BlogComment | null>(null);

  const handleToggleStatus = async (id: string, newStatus: "Publish" | "Unpublish") => {
    try {
      await update.mutateAsync({ id, status: newStatus });
      toast.success(`Comment marked as ${newStatus}`);
    } catch {
      toast.error("Failed to update comment status");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingComment) return;
    try {
      await remove.mutateAsync(deletingComment.id);
      toast.success("Comment permanently deleted");
      setDeletingComment(null);
    } catch {
      toast.error("Failed to delete comment");
    }
  };

  const columnHelper = createColumnHelper<typeof stockFeatures, BlogComment>();

  const columns = useMemo(
    () => [
      columnHelper.accessor("customerName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Customer" />
        ),
        cell: (info) => {
          const row = info.row.original;
          const initials = row.customerName.slice(0, 2).toUpperCase() || "RD";
          return (
            <div className="flex items-center gap-2.5">
              {row.customerAvatar ? (
                <img
                  src={row.customerAvatar}
                  alt={row.customerName}
                  className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <span className="w-7 h-7 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center border border-slate-200 dark:border-slate-700 shrink-0">
                  {initials}
                </span>
              )}
              <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                {row.customerName}
              </span>
            </div>
          );
        },
      }),
      columnHelper.accessor("email", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: (info) => (
          <span className="text-slate-500 dark:text-slate-400 text-xs">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("comment", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Comment" />
        ),
        cell: (info) => (
          <p
            className="text-xs text-slate-700 dark:text-slate-300 max-w-sm line-clamp-1"
            title={info.getValue()}
          >
            {info.getValue()}
          </p>
        ),
      }),
      columnHelper.accessor("createdOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: (info) => (
          <span className="text-slate-500 dark:text-slate-400 text-xs">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Review" />
        ),
        cell: (info) => {
          const row = info.row.original;
          const isPublished = row.status === "Publish";
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={`h-7 text-xs px-2.5 rounded-xs flex items-center gap-1.5 shadow-xs ${
                    isPublished
                      ? "text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20"
                      : "text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20"
                  }`}
                >
                  {row.status}
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-28 rounded-xs">
                <DropdownMenuItem
                  onClick={() => handleToggleStatus(row.id, "Publish")}
                  className="text-xs cursor-pointer"
                >
                  Publish
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleToggleStatus(row.id, "Unpublish")}
                  className="text-xs cursor-pointer text-amber-600"
                >
                  Unpublish
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      }),
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeletingComment(row.original)}
              className="h-7 w-7 rounded-xs text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
              title="Delete Comment"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ),
      }),
    ],
    [columnHelper]
  );

  return (
    <div className="space-y-4">
      {/* Top Header with Total Count Badge */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Comments
          </h4>
          <Badge
            variant="outline"
            className="text-[11px] font-semibold border-primary/40 text-primary bg-primary/5 rounded-xs px-2.5 py-0.5"
          >
            Total Comments : {comments.length}
          </Badge>
        </div>
      </div>

      {/* DataTable Container */}
      <DataTable
        tableName={
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Comments Moderation
          </span>
        }
        columns={columns as any}
        data={comments}
        sorting={sorting}
        setSorting={setSorting}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
      />

      {/* Delete Comment Modal */}
      <DeleteConfirmModal
        isOpen={!!deletingComment}
        onClose={() => setDeletingComment(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Comment"
        description="Are you sure you want to permanently delete this user comment? This cannot be undone."
      />
    </div>
  );
};
