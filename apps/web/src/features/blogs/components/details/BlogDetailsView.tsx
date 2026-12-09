/**
 * @file BlogDetailsView.tsx
 * @description Detailed reader view for a single blog article wired to `/clinic/cms/blogs/:id`.
 * @module features/blogs/components/details/BlogDetailsView
 */

import React from "react";
import { Link, useSearchParams } from "react-router";
import { ChevronLeft, Calendar, Clock, Share2 } from "lucide-react";
import { Badge, Button } from "@elovira/ui";
import { toast } from "sonner";
import { useCmsBlog } from "@/lib/hooks/use-cms-support";

export const BlogDetailsView: React.FC = () => {
  const [searchParams] = useSearchParams();
  const blogId = searchParams.get("id") || undefined;
  const { data: blog, isLoading } = useCmsBlog(blogId);

  if (isLoading || !blog) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center text-xs text-slate-500">
        {isLoading ? "Loading article..." : "No blog article selected."}
      </div>
    );
  }

  const readMinutes = Math.max(2, Math.ceil((blog.content || blog.excerpt || "").split(/\s+/).length / 180));
  const initials =
    blog.author?.name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "ED";

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/blogs"
          className="inline-flex items-center text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors"
        >
          <ChevronLeft className="w-4 h-4 mr-0.5" /> Back to Blogs
        </Link>
        <Link to={`/edit-blog?id=${encodeURIComponent(blog.id)}`}>
          <Button variant="outline" size="sm" className="rounded-sm text-xs shadow-xs">
            Edit Article
          </Button>
        </Link>
      </div>

      <div className="space-y-3">
        <Badge
          variant="outline"
          className="text-xs font-medium border-primary/40 text-primary bg-primary/5 rounded-xs px-2.5 py-0.5"
        >
          {blog.category}
        </Badge>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
          {blog.title}
        </h2>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {blog.author?.avatar ? (
              <img src={blog.author.avatar} alt={blog.author.name} className="w-6 h-6 rounded-full object-cover" />
            ) : (
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center">
                {initials}
              </span>
            )}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {blog.author?.name || "Clinical Editorial Team"}
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> {blog.createdOn}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {readMinutes} min read
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              toast.success("Article link copied");
            }}
            className="ml-auto inline-flex items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            title="Share article"
          >
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
        </div>
      </div>

      {blog.featureImage && (
        <div className="rounded-xs overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-xs">
          <img
            src={blog.featureImage}
            alt={blog.title}
            className="w-full h-auto max-h-[380px] object-cover"
          />
        </div>
      )}

      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-6 md:p-8 space-y-6">
        <div className="prose dark:prose-invert max-w-none space-y-4 text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line">
          {blog.content || blog.excerpt}
        </div>

        {(blog.tags || []).length > 0 && (
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h6 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
              Tags
            </h6>
            <div className="flex flex-wrap items-center gap-2">
              {blog.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium px-2.5 py-1 rounded-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
