/**
 * @file BlogsListView.tsx
 * @description Main blog grid presentation component with pagination and deletion support matching blogs.html.
 *
 * @module features/blogs/components/list/BlogsListView
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { BlogCard } from "./BlogCard";
import { INITIAL_BLOG_POSTS } from "../../data/mock-blogs";
import type { BlogPost } from "../../types/blog";

export const BlogsListView: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);
  const [deletingBlog, setDeletingBlog] = useState<BlogPost | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  /** Handles blog deletion confirmation */
  const handleConfirmDelete = () => {
    if (deletingBlog) {
      setBlogs((prev) => prev.filter((b) => b.id !== deletingBlog.id));
      showNotification(`"${deletingBlog.title}" has been deleted.`);
      setDeletingBlog(null);
    }
  };

  /** Simulates loading additional blog posts */
  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setIsLoadingMore(false);
      showNotification("All current medical articles are loaded.");
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3 text-xs bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Top Header Actions */}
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

      {/* Blog Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((blog) => (
          <BlogCard
            key={blog.id}
            blog={blog}
            onDelete={(b) => setDeletingBlog(b)}
          />
        ))}
      </div>

      {/* Load More Button */}
      <div className="flex justify-center pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLoadMore}
          disabled={isLoadingMore}
          className="rounded-sm shadow-xs border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs px-6"
        >
          {isLoadingMore ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> Loading...
            </>
          ) : (
            <>
              Load More <Loader2 className="w-3.5 h-3.5 ml-1.5" />
            </>
          )}
        </Button>
      </div>

      {/* Delete Confirmation Modal */}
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
