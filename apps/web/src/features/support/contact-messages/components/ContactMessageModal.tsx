/**
 * @file ContactMessageModal.tsx
 * @description Dialog modal for viewing, creating, or editing contact messages matching #edit_contact in contact-messages.html.
 *
 * Implements:
 * - Fields: Name, Email Address, Phone Number, Message
 * - Standardized design tokens: rounded-xs dialog, rounded-sm buttons, shadow-xs
 *
 * @module features/support/contact-messages/components/ContactMessageModal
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
import user01 from "@/assets/img/users/user-01.jpg";
import type {
  ContactMessageItem,
  ContactMessageFormData,
} from "../types/contact-message";

export interface ContactMessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message?: ContactMessageItem | null;
  onSave: (data: ContactMessageFormData, id?: string) => void;
}

export const ContactMessageModal: React.FC<ContactMessageModalProps> = ({
  open,
  onOpenChange,
  message,
  onSave,
}) => {
  const isEditing = Boolean(message);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [messageText, setMessageText] = useState("");

  useEffect(() => {
    if (message) {
      setName(message.name);
      setEmail(message.email);
      setPhone(message.phone);
      setMessageText(message.message);
    } else {
      setName("");
      setEmail("");
      setPhone("");
      setMessageText("");
    }
  }, [message, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) return;

    onSave(
      {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: messageText.trim(),
        avatar: message?.avatar || user01,
      },
      message?.id
    );

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Edit Contact Message" : "Add Contact Message"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Name */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alberto Ripley"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Email Address */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. alberto@example.com"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Phone Number <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +1 41245 54132"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>
          </div>

          {/* Message */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Message
            </Label>
            <Textarea
              rows={3}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Write customer message / inquiry..."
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
              {isEditing ? "Save Changes" : "Add Message"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
