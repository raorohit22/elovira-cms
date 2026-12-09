/**
 * @file BlogCard.tsx
 * @description Single blog post card component wired to live blog query routes.
 * @module features/blogs/components/list/BlogCard
 */

import React from "react";
import { Link } from "react-router";
import { Trash2, Edit2, Calendar, FileText } from "lucide-react";
import { Badge } from "@elovira/ui";
import type { BlogPost } from "../../types/blog";

interface BlogCardProps {
  blog: BlogPost;
  onDelete: (blog: BlogPost) => void;
}

export const BlogCard: React.FC<BlogCardProps> = ({ blog, onDelete }) => {
  const detailsHref = `/blog-details?id=${encodeURIComponent(blog.id)}`;
  const editHref = `/edit-blog?id=${encodeURIComponent(blog.id)}`;

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden group flex flex-col justify-between transition-all hover:shadow-sm">
      <div>
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <Link to={detailsHref} className="block w-full h-full">
            {blog.featureImage ? (
              <img
                src={blog.featureImage}
                alt={blog.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/40">
                <FileText className="w-10 h-10" />
              </div>
            )}
          </Link>

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => onDelete(blog)}
              aria-label={`Delete ${blog.title}`}
              className="w-7 h-7 rounded-xs bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 flex items-center justify-center shadow-xs transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <Link
              to={editHref}
              aria-label={`Edit ${blog.title}`}
              className="w-7 h-7 rounded-xs bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-primary dark:text-slate-300 dark:hover:text-primary flex items-center justify-center shadow-xs transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="p-4 space-y-2.5">
          <Badge
            variant="outline"
            className="text-[11px] font-medium border-primary/40 text-primary bg-primary/5 rounded-xs px-2 py-0.5"
          >
            {blog.category}
          </Badge>

          <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1 hover:text-primary transition-colors">
            <Link to={detailsHref}>{blog.title}</Link>
          </h5>

          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {blog.excerpt}
          </p>
        </div>
      </div>

      <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {blog.createdOn}
        </span>
        {blog.author && (
          <span className="font-medium text-slate-600 dark:text-slate-400">
            {blog.author.name}
          </span>
        )}
      </div>
    </div>
  );
};
