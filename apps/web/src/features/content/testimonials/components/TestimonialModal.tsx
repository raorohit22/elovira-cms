/**
 * @file TestimonialModal.tsx
 * @description Dialog modal for creating or editing testimonials.
 *
 * Implements:
 * - Fields: Customer Name, Email, Country Code, Comment
 * - Standardized design tokens: rounded-xs dialog, rounded-sm buttons, shadow-xs
 * - Downward-anchored dropdowns (position="popper" side="bottom" sideOffset={4})
 *
 * @module features/content/testimonials/components/TestimonialModal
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
import { COUNTRY_LOOKUP } from "@/features/locations/data/mock-geographic";
import user01 from "@/assets/img/users/user-01.jpg";
import type { TestimonialItem, TestimonialFormData } from "../types/testimonial";

export interface TestimonialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  testimonial?: TestimonialItem | null;
  onSave: (data: TestimonialFormData, id?: string) => void;
}

export const TestimonialModal: React.FC<TestimonialModalProps> = ({
  open,
  onOpenChange,
  testimonial,
  onSave,
}) => {
  const isEditing = Boolean(testimonial);

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("US");
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (testimonial) {
      setCustomerName(testimonial.customerName);
      setEmail(testimonial.email);
      setCountryCode(testimonial.countryCode);
      setComment(testimonial.comment);
    } else {
      setCustomerName("");
      setEmail("");
      setCountryCode("US");
      setComment("");
    }
  }, [testimonial, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) return;

    onSave(
      {
        customerName: customerName.trim(),
        email: email.trim(),
        countryCode,
        comment: comment.trim(),
        customerAvatar: testimonial?.customerAvatar || user01,
      },
      testimonial?.id
    );

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Edit Testimonial" : "Add New Testimonial"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Customer Name */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Customer Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Ruth Castleberry"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
            />
          </div>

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
              placeholder="e.g. ruth@gmail.com"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
            />
          </div>

          {/* Country */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Country <span className="text-rose-500">*</span>
            </Label>
            <Select value={countryCode} onValueChange={setCountryCode}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Country" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                {COUNTRY_LOOKUP.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Comment <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write customer feedback or review..."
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
              {isEditing ? "Save Changes" : "Add Testimonial"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
