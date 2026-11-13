/**
 * @file EditLeaveTypeModal.tsx
 * @description Centered Modal dialog for modifying an existing leave category/quota.
 * Replaces #edit_leave_type in leave-type.html.
 *
 * Implements:
 * - Pre-filled Leave Type name
 * - Pre-filled Leave Quota (days count)
 * - Status selector (Active vs Inactive)
 * - Description textarea
 *
 * @module features/hrm/leaves/components/EditLeaveTypeModal
 */

import React, { useEffect, useState } from "react";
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
import type { LeaveTypeItem, LeaveTypeStatus } from "../types/leave";

export interface EditLeaveTypeModalProps {
  isOpen: boolean;
  leaveType: LeaveTypeItem | null;
  onClose: () => void;
  onSave: (updated: LeaveTypeItem) => void;
}

export const EditLeaveTypeModal: React.FC<EditLeaveTypeModalProps> = ({
  isOpen,
  leaveType,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [quota, setQuota] = useState<number>(12);
  const [status, setStatus] = useState<LeaveTypeStatus>("Active");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (leaveType) {
      setName(leaveType.name);
      setQuota(leaveType.quota);
      setStatus(leaveType.status);
      setDescription(leaveType.description || "");
    }
  }, [leaveType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveType || !name.trim()) return;

    onSave({
      ...leaveType,
      name: name.trim(),
      quota: Math.max(1, quota),
      status,
      description: description.trim(),
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Leave Type"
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
            onClick={onClose}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
