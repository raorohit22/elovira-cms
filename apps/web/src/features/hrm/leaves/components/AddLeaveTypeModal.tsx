/**
 * @file AddLeaveTypeModal.tsx
 * @description Centered Modal dialog for creating a new leave category/quota.
 * Replaces #add_leave_type in leave-type.html.
 *
 * Implements:
 * - Leave Type title input
 * - Leave Quota allowance number input
 * - Status selector (Active vs Inactive)
 * - Description textarea
 *
 * @module features/hrm/leaves/components/AddLeaveTypeModal
 */

import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { LeaveTypeFormData, LeaveTypeStatus } from "../types/leave";

export interface AddLeaveTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (formData: LeaveTypeFormData) => void;
}

export const AddLeaveTypeModal: React.FC<AddLeaveTypeModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");
  const [quota, setQuota] = useState<number>(12);
  const [status, setStatus] = useState<LeaveTypeStatus>("Active");
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setName("");
    setQuota(12);
    setStatus("Active");
    setDescription("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      quota: Math.max(1, quota),
      status,
      description: description.trim(),
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Add Leave Type"
      className="sm:max-w-md"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Leave Type Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Leave Type <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. Parental Leave"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-9 text-xs"
          />
        </div>

        {/* Leave Quota */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Leave Quota (Days) <span className="text-rose-500">*</span>
          </label>
          <Input
            type="number"
            min="1"
            value={quota}
            onChange={(e) => setQuota(parseInt(e.target.value) || 1)}
            required
            className="h-9 text-xs"
          />
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Status
          </label>
          <Select
            value={status}
            onValueChange={(val) => setStatus(val as LeaveTypeStatus)}
          >
            <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700">
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Active" className="text-xs">
                Active
              </SelectItem>
              <SelectItem value="Inactive" className="text-xs">
                Inactive
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </label>
          <Textarea
            placeholder="Describe policy details or eligibility requirements..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="text-xs resize-none"
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Add New Leave Type
          </Button>
        </div>
      </form>
    </Modal>
  );
};
