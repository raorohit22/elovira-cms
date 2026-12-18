/**
 * @file EditDepartmentModal.tsx
 * @description Centered Modal dialog for updating existing department data.
 * Replaces #edit_deparment in hrm-departments.html.
 *
 * Implements:
 * - Pre-populated Department Name input
 * - Description textarea
 * - Status selector (Active / Inactive)
 * - Standardized DatePicker for Created Date
 * - Doctor/Staff headcount update
 *
 * @module features/hrm/departments/components/EditDepartmentModal
 */

import React, { useMemo } from "react";
import { format, parse } from "date-fns";
import {
  Modal,
  Button,
  Input,
  Textarea,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import type { Department, DepartmentStatus } from "../types/department";

const parseSafeDate = (dateStr?: string): Date => {
  if (!dateStr) return new Date();
  try {
    const parsed = parse(dateStr, "dd MMM yyyy", new Date());
    if (!isNaN(parsed.getTime())) return parsed;
    const direct = new Date(dateStr);
    if (!isNaN(direct.getTime())) return direct;
  } catch {
    // Fallback
  }
  return new Date();
};

export interface EditDepartmentModalProps {
  isOpen: boolean;
  department: Department | null;
  onClose: () => void;
  onSave: (updated: Department) => void;
}

export const EditDepartmentModal: React.FC<EditDepartmentModalProps> = ({
  isOpen,
  department,
  onClose,
  onSave,
}) => {
  const baseDept = useMemo(
    () => ({
      name: department?.name ?? "",
      description: department?.description || "",
      status: department?.status ?? ("Active" as DepartmentStatus),
      createdDate: parseSafeDate(department?.createdDate) as Date | undefined,
      doctorCount: (department?.doctorCount ?? 10) as number | string,
    }),
    [department],
  );
  const [form, setForm] = useServerDraft(baseDept, `${department?.id ?? ""}-${isOpen}`);
  const { name, description, status, createdDate, doctorCount } = form;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!department || !name.trim()) return;

    const formattedDate = createdDate
      ? format(createdDate, "dd MMM yyyy")
      : department.createdDate;

    onSave({
      ...department,
      name: name.trim(),
      description: description.trim(),
      status,
      createdDate: formattedDate,
      doctorCount: Number(doctorCount) || 0,
    });

    onClose();
  };

  if (!department) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Department"
      className="sm:max-w-lg"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Department Name */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Department Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            placeholder="e.g. Cardiology"
            value={name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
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
            onValueChange={(val) => setForm((p) => ({ ...p, status: val as DepartmentStatus }))}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              <SelectItem value="Active" className="text-xs">
                Active
              </SelectItem>
              <SelectItem value="Inactive" className="text-xs">
                Inactive
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Created Date (DatePicker) */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Created Date
          </Label>
          <DatePicker
            date={createdDate}
            setDate={(d) => setForm((p) => ({ ...p, createdDate: d }))}
            placeholder="Select created date"
          />
        </div>

        {/* Doctor Count */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Doctor / Staff Headcount
          </Label>
          <Input
            type="number"
            min={0}
            placeholder="e.g. 15"
            value={doctorCount}
            onChange={(e) => setForm((p) => ({ ...p, doctorCount: e.target.value }))}
            className="h-9 text-xs font-mono"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </Label>
          <Textarea
            rows={3}
            placeholder="Brief overview of department functions and services..."
            value={description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="text-xs resize-none"
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
