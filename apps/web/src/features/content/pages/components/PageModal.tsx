/**
 * @file PageModal.tsx
 * @description Dialog modal for creating or editing pages matching add-page.html and edit-page.html.
 *
 * Implements:
 * - Fields: Title, Slug, Meta Description, Meta Keywords, Location (Top Menu / Quick Links), Language, Content, Status
 * - Automatic slug generation from Title
 * - Standardized design tokens: rounded-xs dialog, rounded-sm buttons, shadow-xs
 * - Downward SelectContent positioning
 *
 * @module features/content/pages/components/PageModal
 */

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAGE_LANGUAGE_OPTIONS } from "../data/mock-pages";
import type { PageItem, PageFormData, PageLocation, PageStatus } from "../types/page";

export interface PageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  page?: PageItem | null;
  onSave: (data: PageFormData, id?: string) => void;
}

export const PageModal: React.FC<PageModalProps> = ({
  open,
  onOpenChange,
  page,
  onSave,
}) => {
  const isEditing = Boolean(page);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [metaKeywords, setMetaKeywords] = useState("");
  const [location, setLocation] = useState<PageLocation>("Top Menu");
  const [language, setLanguage] = useState("English");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<PageStatus>("Active");

  // Sync state when page prop changes or modal opens
  useEffect(() => {
    if (page) {
      setTitle(page.title);
      setSlug(page.slug);
      setMetaDescription(page.metaDescription || "");
      setMetaKeywords(page.metaKeywords || "");
      setLocation(page.location || "Top Menu");
      setLanguage(page.language || "English");
      setContent(page.content || "");
      setStatus(page.status);
    } else {
      setTitle("");
      setSlug("");
      setMetaDescription("");
      setMetaKeywords("");
      setLocation("Top Menu");
      setLanguage("English");
      setContent("");
      setStatus("Active");
    }
  }, [page, open]);

  // Auto-slugify title if user hasn't explicitly customized slug
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditing) {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setSlug(generatedSlug);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave(
      {
        title: title.trim(),
        slug: slug.trim() || title.trim().toLowerCase().replace(/\s+/g, "-"),
        metaDescription: metaDescription.trim(),
        metaKeywords: metaKeywords.trim(),
        location,
        language,
        content: content.trim(),
        status,
      },
      page?.id
    );

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Edit Page" : "Add New Page"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Title <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Specializations"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>

            {/* Slug */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Slug <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. specializations"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs font-mono"
              />
            </div>

            {/* Meta Description */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Description <span className="text-slate-400 font-normal">(Meta Tag)</span>
              </Label>
              <Input
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Short meta description..."
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>

            {/* Meta Keywords */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Keywords <span className="text-slate-400 font-normal">(Meta Tag)</span>
              </Label>
              <Input
                value={metaKeywords}
                onChange={(e) => setMetaKeywords(e.target.value)}
                placeholder="e.g. hospital, doctors, clinic"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>

            {/* Location (Top Menu / Quick Links) */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Location
              </Label>
              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="pageLocation"
                    value="Top Menu"
                    checked={location === "Top Menu"}
                    onChange={() => setLocation("Top Menu")}
                    className="text-primary focus:ring-primary w-3.5 h-3.5"
                  />
                  Top Menu
                </label>
                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="pageLocation"
                    value="Quick Links"
                    checked={location === "Quick Links"}
                    onChange={() => setLocation("Quick Links")}
                    className="text-primary focus:ring-primary w-3.5 h-3.5"
                  />
                  Quick Links
                </label>
              </div>
            </div>

            {/* Language */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Language
              </Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  side="bottom"
                  sideOffset={4}
                  className="text-xs rounded-xs"
                >
                  {PAGE_LANGUAGE_OPTIONS.map((lang) => (
                    <SelectItem key={lang} value={lang}>
                      {lang}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <Select
              value={status}
              onValueChange={(val) => setStatus(val as PageStatus)}
            >
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Content / Description Textarea */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Page Content
            </Label>
            <Textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter page content or summary..."
              className="text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs h-8 px-4 rounded-sm shadow-xs border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium"
            >
              {isEditing ? "Save Changes" : "Add Page"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
