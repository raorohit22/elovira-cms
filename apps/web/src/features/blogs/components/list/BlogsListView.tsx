/**
 * @file BlogsListView.tsx
 * @description Main blog grid presentation component with pagination and deletion support matching blogs.html.
 *
 * @module features/blogs/components/list/BlogsListView
 */

import React, { useState } from "react";
import { Link } from "react-router";
import { Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { BlogCard } from "./BlogCard";
import { useCmsBlogs } from "@/lib/hooks/use-cms-support";
import type { BlogPost } from "../../types/blog";

export const BlogsListView: React.FC = () => {
  const { query, remove } = useCmsBlogs();
  const blogs = query.data ?? [];
  const [deletingBlog, setDeletingBlog] = useState<BlogPost | null>(null);

  const handleConfirmDelete = async () => {
    if (!deletingBlog) return;
    try {
      await remove.mutateAsync(deletingBlog.id);
      toast.success(`"${deletingBlog.title}" has been deleted.`);
      setDeletingBlog(null);
    } catch {
      toast.error("Failed to delete blog article");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Medical Blogs & Articles
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Publish educational articles, clinical wellness guides, and health news
          </p>
        </div>
        <Link to="/add-blog">
          <Button size="sm" className="rounded-sm bg-primary text-white flex items-center gap-1.5 shadow-xs">
            <Plus className="w-4 h-4" /> New Blog
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((blog) => (
          <BlogCard key={blog.id} blog={blog} onDelete={(b) => setDeletingBlog(b)} />
        ))}
      </div>

      <div className="flex justify-center pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => query.refetch()}
          disabled={query.isFetching}
          className="rounded-sm shadow-xs border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs px-6"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${query.isFetching ? "animate-spin" : ""}`} />
          Refresh Articles
        </Button>
      </div>

      <DeleteConfirmModal
        isOpen={!!deletingBlog}
        onClose={() => setDeletingBlog(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Blog Post"
        description={`Are you sure you want to delete "${deletingBlog?.title}"? This article will be unlinked from public clinic feeds.`}
      />
    </div>
  );
};
