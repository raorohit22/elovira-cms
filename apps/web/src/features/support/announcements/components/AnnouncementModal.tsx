/**
 * @file AnnouncementModal.tsx
 * @description Dialog modal for creating or editing announcements matching #add_announcement and #edit_announcement in announcements.html.
 *
 * Implements:
 * - Fields: Announcement Title, Announcement Type, Content, Status
 * - Standardized design tokens: rounded-xs dialog, rounded-sm buttons, shadow-xs
 * - Downward-anchored dropdowns (position="popper" side="bottom" sideOffset={4})
 *
 * @module features/support/announcements/components/AnnouncementModal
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
import {
  ANNOUNCEMENT_TYPES,
  type AnnouncementItem,
  type AnnouncementFormData,
  type AnnouncementStatus,
} from "../types/announcement";

export interface AnnouncementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  announcement?: AnnouncementItem | null;
  onSave: (data: AnnouncementFormData, id?: string) => void;
}

export const AnnouncementModal: React.FC<AnnouncementModalProps> = ({
  open,
  onOpenChange,
  announcement,
  onSave,
}) => {
  const isEditing = Boolean(announcement);

  const [title, setTitle] = useState("");
  const [type, setType] = useState<string>("System Update");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<AnnouncementStatus>("Active");

  useEffect(() => {
    if (announcement) {
      setTitle(announcement.title);
      setType(announcement.type);
      setContent(announcement.content);
      setStatus(announcement.status);
    } else {
      setTitle("");
      setType("System Update");
      setContent("");
      setStatus("Active");
    }
  }, [announcement, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onSave(
      {
        title: title.trim(),
        type,
        content: content.trim(),
        status,
      },
      announcement?.id
    );

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Edit Announcement" : "Add New Announcement"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Announcement Title <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. System Maintenance Scheduled"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
            />
          </div>

          {/* Type & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Announcement Type <span className="text-rose-500">*</span>
              </Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  side="bottom"
                  sideOffset={4}
                  className="text-xs rounded-xs"
                >
                  {ANNOUNCEMENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Status <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as AnnouncementStatus)}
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
          </div>

          {/* Content */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Content / Details <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Announcement message body..."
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
              {isEditing ? "Save Changes" : "Add Announcement"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
