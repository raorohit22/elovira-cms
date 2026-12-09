/**
 * @file BlogFormView.tsx
 * @description Blog creation and editor component matching add-blog.html and edit-blog.html.
 *
 * Supports:
 * - Dynamic mode ("create" or "edit")
 * - Back link navigation to /blogs
 * - Interactive category dropdown
 * - Multi-tag badging with chip removal
 * - Feature image upload with preview and quick-removal overlay
 * - Full content editor with validation
 *
 * @module features/blogs/components/form/BlogFormView
 */

import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronLeft, X, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  Input,
  Label,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useCmsBlogCategories, useCmsBlogs } from "@/lib/hooks/use-cms-support";
import { useAuthStore } from "@/store/auth";
import type { BlogPost } from "../../types/blog";

interface BlogFormViewProps {
  mode: "create" | "edit";
  initialBlog?: BlogPost;
}

export const BlogFormView: React.FC<BlogFormViewProps> = ({
  mode,
  initialBlog,
}) => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const user = useAuthStore((s) => s.user);
  const { query: categoriesQuery } = useCmsBlogCategories();
  const { create, update } = useCmsBlogs();
  const categories = categoriesQuery.data ?? [];

  const [title, setTitle] = useState(mode === "edit" && initialBlog ? initialBlog.title : "");
  const [category, setCategory] = useState(
    mode === "edit" && initialBlog ? initialBlog.category : "General Medicine",
  );
  const [content, setContent] = useState(
    mode === "edit" && initialBlog ? initialBlog.content : "",
  );
  const [tags, setTags] = useState<string[]>(
    mode === "edit" && initialBlog ? initialBlog.tags : ["Preventive Care"],
  );
  const [tagInput, setTagInput] = useState("");
  const [featureImage, setFeatureImage] = useState<string | null>(
    mode === "edit" && initialBlog ? initialBlog.featureImage : null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (mode === "create" && !initialBlog && categories[0]?.name && category === "General Medicine") {
      setCategory(categories[0].name);
    }
  }, [categories, mode, initialBlog, category]);

  /** Adds tag when user presses Enter or Comma */
  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const trimmed = tagInput.trim().replace(/^,+|,+$/g, "");
      if (trimmed && !tags.includes(trimmed)) {
        setTags([...tags, trimmed]);
        setTagInput("");
      }
    }
  };

  /** Removes specific tag */
  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  /** Handles image file selection as data URI preview */
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFeatureImage(url);
    }
  };

  /** Handles live PostgreSQL create/update submission */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSubmitting(true);
    try {
      const excerpt = content.trim().slice(0, 140) || title.trim();
      if (mode === "edit" && initialBlog?.id) {
        await update.mutateAsync({
          id: initialBlog.id,
          title: title.trim(),
          category,
          excerpt,
          content: content.trim(),
          tags,
          featureImage: featureImage || "",
        });
        toast.success("Blog post updated");
      } else {
        await create.mutateAsync({
          title: title.trim(),
          category,
          excerpt,
          content: content.trim(),
          tags,
          featureImage: featureImage || "",
          authorName: user?.fullName || "Clinical Editorial Team",
          authorRole: user?.roles?.[0] || "Physician",
        });
        toast.success("Blog post published");
      }
      navigate("/blogs");
    } catch {
      toast.error("Failed to save blog post");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Back to Blogs link */}
      <div>
        <Link
          to="/blogs"
          className="inline-flex items-center text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors"
        >
          <ChevronLeft className="w-4 h-4 mr-0.5" /> Back to Blogs
        </Link>
      </div>

      {/* Main Form Card */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-5 md:p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Title <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              placeholder="e.g. Health First: Your Guide to Better Living"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 text-xs rounded-xs"
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category <span className="text-rose-500">*</span>
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                {(categories.length > 0 ? categories : [{ id: "default", name: "General Medicine" }]).map((cat) => (
                  <SelectItem key={cat.id} value={cat.name}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Content Editor */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Content <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              rows={8}
              placeholder="Write or paste your clinical article content here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="text-xs rounded-xs font-sans leading-relaxed resize-y"
              required
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tags
            </Label>
            <div className="flex flex-wrap items-center gap-1.5 p-2 min-h-10 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-xs"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove tag ${tag}`}
                    className="text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                placeholder={tags.length === 0 ? "Type a tag and press Enter..." : "Add tag..."}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                className="flex-1 bg-transparent border-0 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none min-w-[120px]"
              />
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Press Enter or comma to add multiple tags
            </p>
          </div>

          {/* Feature Image Upload */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Feature Image
            </Label>
            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-sm text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" /> Choose Image
              </Button>
              <span className="text-[11px] text-slate-400">
                Recommended 1200x630 (JPG, PNG, WebP)
              </span>
            </div>

            {/* Selected Image Preview with Removal Button */}
            {featureImage && (
              <div className="relative inline-block mt-2 rounded-xs overflow-hidden border border-slate-200 dark:border-slate-800 group">
                <img
                  src={featureImage}
                  alt="Selected Feature"
                  className="w-48 h-28 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setFeatureImage(null)}
                  aria-label="Remove feature image"
                  className="absolute top-1 right-1 p-1 bg-slate-900/70 hover:bg-rose-600 text-white rounded-full transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Link to="/blogs">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-sm text-xs"
              >
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="rounded-sm bg-primary text-white text-xs shadow-xs"
            >
              {isSubmitting
                ? "Saving..."
                : mode === "create"
                ? "Add Blog"
                : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
