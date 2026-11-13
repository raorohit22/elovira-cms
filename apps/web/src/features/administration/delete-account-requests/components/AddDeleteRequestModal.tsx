/**
 * @file AddDeleteRequestModal.tsx
 * @description Centered Dialog modal for submitting a new account deletion request.
 *
 * Implements:
 * - High quality form inputs for User Name, Requisition Date, Delete Request Date, and Status
 * - Enterprise validation and submission handling
 * - Standardized design tokens: rounded-xs modal, rounded-sm buttons, shadow-xs
 *
 * @module features/administration/delete-account-requests/components/AddDeleteRequestModal
 */

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  AccountRequestStatus,
  DeleteAccountRequestFormData,
} from "../types/delete-request";

export interface AddDeleteRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (data: DeleteAccountRequestFormData) => void;
}

export const AddDeleteRequestModal: React.FC<AddDeleteRequestModalProps> = ({
  open,
  onOpenChange,
  onAdd,
}) => {
  const [userName, setUserName] = useState("");
  const [requisitionDate, setRequisitionDate] = useState(
    new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  );
  const [deleteRequestDate, setDeleteRequestDate] = useState(
    new Date(Date.now() + 7 * 86400000).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  );
  const [status, setStatus] = useState<AccountRequestStatus>("Available");
  const [reason, setReason] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) return;

    onAdd({
      userName: userName.trim(),
      requisitionDate: requisitionDate.trim(),
      deleteRequestDate: deleteRequestDate.trim(),
      status,
      reason: reason.trim() || undefined,
    });

    // Reset form
    setUserName("");
    setReason("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-6 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
            Add Delete Account Request
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-3">
          {/* User Name */}
          <div className="space-y-1.5">
            <Label htmlFor="user-name" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              User Full Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="user-name"
              placeholder="e.g. John Doe"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Requisition Date */}
            <div className="space-y-1.5">
              <Label htmlFor="req-date" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Requisition Date <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="req-date"
                value={requisitionDate}
                onChange={(e) => setRequisitionDate(e.target.value)}
                placeholder="e.g. 22 Apr 2025"
                required
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>

            {/* Delete Request Date */}
            <div className="space-y-1.5">
              <Label htmlFor="del-date" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Delete Request Date <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="del-date"
                value={deleteRequestDate}
                onChange={(e) => setDeleteRequestDate(e.target.value)}
                placeholder="e.g. 30 Apr 2025"
                required
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
            </div>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label htmlFor="req-status" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Status <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={status}
              onValueChange={(val) => setStatus(val as AccountRequestStatus)}
            >
              <SelectTrigger id="req-status" className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="rounded-xs text-xs">
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="Unavailable">Unavailable</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reason */}
          <div className="space-y-1.5">
            <Label htmlFor="req-reason" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Cancellation / Request Reason
            </Label>
            <Input
              id="req-reason"
              placeholder="e.g. Contract expiration or employee departure"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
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
              className="text-xs h-8 px-4 rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium"
            >
              Create Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
