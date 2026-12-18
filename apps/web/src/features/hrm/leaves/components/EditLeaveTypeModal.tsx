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

import React, { useMemo } from "react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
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
  const baseLeaveType = useMemo(
    () => ({
      name: leaveType?.name ?? "",
      quota: leaveType?.quota ?? 12,
      status: (leaveType?.status ?? "Active") as LeaveTypeStatus,
      description: leaveType?.description || "",
    }),
    [leaveType],
  );
  const [form, setForm] = useServerDraft(baseLeaveType, `${leaveType?.id ?? ""}-${isOpen}`);
  const { name, quota, status, description } = form;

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
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Leave Type <span className="text-rose-500">*</span>
          </Label>
          <Input
            value={name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
            className="h-9 text-xs"
          />
        </div>

        {/* Leave Quota */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Leave Quota (Days) <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="number"
            min="1"
            value={quota}
            onChange={(e) => setForm((p) => ({ ...p, quota: parseInt(e.target.value) || 1 }))}
            required
            className="h-9 text-xs"
          />
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Status
          </Label>
          <Select
            value={status}
            onValueChange={(val) => setForm((p) => ({ ...p, status: val as LeaveTypeStatus }))}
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
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </Label>
          <Textarea
            value={description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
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
