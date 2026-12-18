/**
 * @file NewsletterModal.tsx
 * @description Dialog modal for subscribing a new email to the newsletter list.
 *
 * Implements:
 * - Field: Email Address
 * - Standardized design tokens: rounded-xs dialog, rounded-sm buttons, shadow-xs
 *
 * @module features/support/newsletters/components/NewsletterModal
 */

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Label,
} from "@elovira/ui";
import type {
  NewsletterItem,
  NewsletterFormData,
} from "../types/newsletter";

export interface NewsletterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newsletter?: NewsletterItem | null;
  onSave: (data: NewsletterFormData, id?: string) => void;
}

export const NewsletterModal: React.FC<NewsletterModalProps> = ({
  open,
  onOpenChange,
  newsletter,
  onSave,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
      <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
        <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
          {newsletter ? "Edit Subscriber" : "Add New Subscriber"}
        </DialogTitle>
      </DialogHeader>
      {open ? (
        <NewsletterForm
          key={newsletter?.id ?? "new"}
          onOpenChange={onOpenChange}
          newsletter={newsletter}
          onSave={onSave}
        />
      ) : null}
    </DialogContent>
  </Dialog>
);

const NewsletterForm: React.FC<Omit<NewsletterModalProps, "open">> = ({
  onOpenChange,
  newsletter,
  onSave,
}) => {
  const isEditing = Boolean(newsletter);
  const [email, setEmail] = useState(newsletter?.email ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    onSave(
      {
        email: email.trim(),
      },
      newsletter?.id
    );

    onOpenChange(false);
  };

  return (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Email */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Email Address <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. subscriber@example.com"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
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
              {isEditing ? "Save Changes" : "Add Subscriber"}
            </Button>
          </div>
        </form>
  );
};
