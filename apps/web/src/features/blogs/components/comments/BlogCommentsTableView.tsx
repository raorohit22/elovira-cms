/**
 * @file BlogCommentsTableView.tsx
 * @description Blog reader comments moderation table view matching blog-comments.html.
 *
 * @module features/blogs/components/comments/BlogCommentsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { Trash2, ChevronDown, Check } from "lucide-react";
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
import { INITIAL_BLOG_COMMENTS } from "../../data/mock-blogs";
import type { BlogComment } from "../../types/blog";

export const BlogCommentsTableView: React.FC = () => {
  const [comments, setComments] = useState<BlogComment[]>(INITIAL_BLOG_COMMENTS);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const [deletingComment, setDeletingComment] = useState<BlogComment | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  /** Toggles Publish / Unpublish status */
  const handleToggleStatus = (id: string, newStatus: "Publish" | "Unpublish") => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );
    showNotification(`Comment marked as ${newStatus}`);
  };

  /** Handles comment deletion */
  const handleConfirmDelete = () => {
    if (deletingComment) {
      setComments((prev) => prev.filter((c) => c.id !== deletingComment.id));
      showNotification("Comment permanently deleted");
      setDeletingComment(null);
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
          return (
            <div className="flex items-center gap-2.5">
              <img
                src={row.customerAvatar}
                alt={row.customerName}
                className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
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
      {/* Toast Notification */}
      {notification && (
        <div className="p-3 text-xs bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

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
