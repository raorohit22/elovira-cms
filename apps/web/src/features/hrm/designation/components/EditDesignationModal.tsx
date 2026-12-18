/**
 * @file EditDesignationModal.tsx
 * @description Centered Modal dialog for updating existing designation data.
 * Replaces #edit_designation in designation.html.
 *
 * Implements:
 * - Pre-populated Staff Classification (Staff vs Doctor)
 * - Pre-populated Designation Name input
 * - Department selection dropdown
 * - Status selector (Active / Inactive)
 * - Standardized DatePicker for Created Date
 * - Description textarea
 *
 * @module features/hrm/designation/components/EditDesignationModal
 */

import React, { useMemo } from "react";
import { format, parse } from "date-fns";
import {
  Modal,
  Button,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Textarea,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useClinicDepartmentsList } from "@/lib/hooks/use-hrm";
import type {
  Designation,
  DesignationStatus,
  DesignationType,
} from "../types/designation";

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

export interface EditDesignationModalProps {
  isOpen: boolean;
  designation: Designation | null;
  onClose: () => void;
  onSave: (updated: Designation) => void;
}

export const EditDesignationModal: React.FC<EditDesignationModalProps> = ({
  isOpen,
  designation,
  onClose,
  onSave,
}) => {
  const { data: deptRows = [] } = useClinicDepartmentsList();
  const departmentOptions = useMemo(
    () => deptRows.map((d) => d.department_name).filter(Boolean),
    [deptRows],
  );

  const baseDesignation = useMemo(
    () => ({
      type: (designation?.type || "Staff") as DesignationType,
      name: designation?.name ?? "",
      department: designation?.department || "Nursing",
      status: (designation?.status ?? "Active") as DesignationStatus,
      createdDate: parseSafeDate(designation?.createdDate) as Date | undefined,
      description: designation?.description || "",
    }),
    [designation],
  );
  const [form, setForm] = useServerDraft(baseDesignation, `${designation?.id ?? ""}-${isOpen}`);
  const { type, name, department, status, createdDate, description } = form;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!designation || !name.trim()) return;

    const formattedDate = createdDate
      ? format(createdDate, "dd MMM yyyy")
      : designation.createdDate;

    onSave({
      ...designation,
      type,
      name: name.trim(),
      department,
      status,
      createdDate: formattedDate,
      description: description.trim(),
    });

    onClose();
  };

  if (!designation) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Designation"
      className="sm:max-w-lg"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Designation Classification (Staff / Doctor) */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Staff Classification
          </Label>
          <RadioGroup
            value={type}
            onValueChange={(value) =>
              setForm((p) => ({ ...p, type: value as "Staff" | "Doctor" }))
            }
            className="flex items-center gap-6 pt-1"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="Staff" id="edit-designation-type-staff" />
              <Label
                htmlFor="edit-designation-type-staff"
                className="cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Staff
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="Doctor" id="edit-designation-type-doctor" />
              <Label
                htmlFor="edit-designation-type-doctor"
                className="cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Doctor
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Designation Name */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Designation Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            placeholder="e.g. Registered Nurse"
            value={name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
            className="h-9 text-xs"
          />
        </div>

        {/* Department Selection */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Department <span className="text-rose-500">*</span>
          </Label>
          <Select
            value={department}
            onValueChange={(val) => setForm((p) => ({ ...p, department: val }))}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              {departmentOptions.map((dept) => (
                <SelectItem key={dept} value={dept} className="text-xs">
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Status
          </Label>
          <Select
            value={status}
            onValueChange={(val) => setForm((p) => ({ ...p, status: val as DesignationStatus }))}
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

        {/* Description */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </Label>
          <Textarea
            placeholder="Brief overview of duties and responsibilities..."
            rows={3}
            value={description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="text-xs resize-none"
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-9 px-4 rounded-sm border-slate-200 dark:border-slate-700"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-9 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
