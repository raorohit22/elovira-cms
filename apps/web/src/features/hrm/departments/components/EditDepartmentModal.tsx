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

import React, { useEffect, useState } from "react";
import { format, parse } from "date-fns";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Department, DepartmentStatus } from "../types/department";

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
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<DepartmentStatus>("Active");
  const [createdDate, setCreatedDate] = useState<Date | undefined>(new Date());
  const [doctorCount, setDoctorCount] = useState<number | string>(10);

  // Helper to parse date strings safely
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

  useEffect(() => {
    if (department) {
      setName(department.name);
      setDescription(department.description || "");
      setStatus(department.status);
      setCreatedDate(parseSafeDate(department.createdDate));
      setDoctorCount(department.doctorCount);
    }
  }, [department]);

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
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Department Name <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. Cardiology"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            onValueChange={(val) => setStatus(val as DepartmentStatus)}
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
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Created Date
          </label>
          <DatePicker
            date={createdDate}
            setDate={setCreatedDate}
            placeholder="Select created date"
          />
        </div>

        {/* Doctor Count */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Doctor / Staff Headcount
          </label>
          <Input
            type="number"
            min={0}
            placeholder="e.g. 15"
            value={doctorCount}
            onChange={(e) => setDoctorCount(e.target.value)}
            className="h-9 text-xs font-mono"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </label>
          <Textarea
            rows={3}
            placeholder="Brief overview of department functions and services..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
