/**
 * @file FaqModal.tsx
 * @description Dialog modal for creating or editing FAQ items matching #add_faq and #edit_faq in faq.html.
 *
 * Implements:
 * - Fields: Category, Question, and Answer
 * - Standardized design tokens: rounded-xs dialog, rounded-sm buttons, shadow-xs
 * - Downward-anchored dropdowns (position="popper" side="bottom" sideOffset={4})
 *
 * @module features/content/faq/components/FaqModal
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
import { FAQ_CATEGORIES, type FaqItem, type FaqFormData } from "../types/faq";

export interface FaqModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  faq?: FaqItem | null;
  onSave: (data: FaqFormData, id?: string) => void;
}

export const FaqModal: React.FC<FaqModalProps> = ({
  open,
  onOpenChange,
  faq,
  onSave,
}) => {
  const isEditing = Boolean(faq);

  const [category, setCategory] = useState<string>("General");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  useEffect(() => {
    if (faq) {
      setCategory(faq.category);
      setQuestion(faq.question);
      setAnswer(faq.answer);
    } else {
      setCategory("General");
      setQuestion("");
      setAnswer("");
    }
  }, [faq, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;

    onSave(
      {
        category,
        question: question.trim(),
        answer: answer.trim(),
      },
      faq?.id
    );

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Edit FAQ" : "Add FAQ"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Category <span className="text-rose-500">*</span>
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                {FAQ_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Question */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Question <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What services does your clinic offer?"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
            />
          </div>

          {/* Answer */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Answer <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              required
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Provide a clear, detailed explanation..."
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
              {isEditing ? "Save Changes" : "Add FAQ"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
