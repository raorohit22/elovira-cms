/**
 * @file TicketModal.tsx
 * @description Dialog modal for creating or editing tickets matching #add_tickets and #edit_tickets in tickets.html.
 *
 * Implements:
 * - Fields: Ticket ID, Created By, Phone Number, Email Address, Subject, Category, Priority, Assignee, Status, Description
 * - Standardized design tokens: rounded-xs dialog, rounded-sm buttons, shadow-xs
 * - Downward-anchored dropdowns (position="popper" side="bottom" sideOffset={4})
 *
 * @module features/support/tickets/components/TicketModal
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
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import user01 from "@/assets/img/users/user-01.jpg";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketItem,
  type TicketFormData,
  type TicketPriority,
  type TicketStatus,
} from "../types/ticket";

export interface TicketModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket?: TicketItem | null;
  onSave: (data: TicketFormData, id?: string) => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({
  open,
  onOpenChange,
  ticket,
  onSave,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="w-full sm:max-w-lg p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs max-h-[90vh] overflow-y-auto">
      <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
        <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
          {ticket ? `Edit Ticket (${ticket.ticketId})` : "Add New Ticket"}
        </DialogTitle>
      </DialogHeader>
      {open ? (
        <TicketForm
          key={ticket?.id ?? "new"}
          onOpenChange={onOpenChange}
          ticket={ticket}
          onSave={onSave}
        />
      ) : null}
    </DialogContent>
  </Dialog>
);

const TicketForm: React.FC<Omit<TicketModalProps, "open">> = ({
  onOpenChange,
  ticket,
  onSave,
}) => {
  const isEditing = Boolean(ticket);

  const [createdBy, setCreatedBy] = useState(ticket?.createdBy ?? "");
  const [phone, setPhone] = useState(ticket?.phone || "");
  const [email, setEmail] = useState(ticket?.email || "");
  const [subject, setSubject] = useState(ticket?.subject ?? "");
  const [category, setCategory] = useState<string>(ticket?.category || "Technical Issues");
  const [priority, setPriority] = useState<TicketPriority>(ticket?.priority ?? "Medium");
  const [assignee, setAssignee] = useState(ticket?.assignee ?? "IT Team");
  const [status, setStatus] = useState<TicketStatus>(ticket?.status ?? "Open");
  const [description, setDescription] = useState(ticket?.description || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdBy.trim() || !subject.trim()) return;

    onSave(
      {
        ticketId: ticket?.ticketId,
        createdBy: createdBy.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject: subject.trim(),
        category,
        priority,
        assignee: assignee.trim() || "IT Team",
        status,
        description: description.trim(),
        avatar: ticket?.avatar || user01,
      },
      ticket?.id
    );

    onOpenChange(false);
  };

  return (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Row 1: Created By & Subject */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Created By <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={createdBy}
                onChange={(e) => setCreatedBy(e.target.value)}
                placeholder="e.g. Alberto Ripley"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Subject <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Scheduling Error"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>
          </div>

          {/* Row 2: Phone & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Phone Number
              </Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +1 41245 54132"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. alberto@example.com"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>
          </div>

          {/* Row 3: Category & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Category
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
                  {TICKET_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Priority <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v as TicketPriority)}
              >
                <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                  <SelectValue placeholder="Select Priority" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  side="bottom"
                  sideOffset={4}
                  className="text-xs rounded-xs"
                >
                  {TICKET_PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 4: Assignee & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Assignee
              </Label>
              <Input
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="e.g. IT Team"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Status <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as TicketStatus)}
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
                  {TICKET_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Content / Description
            </Label>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe ticket issue details..."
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
              {isEditing ? "Save Changes" : "Add Ticket"}
            </Button>
          </div>
        </form>
  );
};
