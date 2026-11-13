/**
 * @file AddDepartmentModal.tsx
 * @description Centered Modal dialog for creating a new clinic or hospital department.
 * Replaces #add_department in hrm-departments.html.
 *
 * Implements:
 * - Department name input with validation
 * - Description textarea
 * - Status selector (Active / Inactive)
 * - Standardized DatePicker for Created Date
 * - Doctor/Staff allocation headcount
 *
 * @module features/hrm/departments/components/AddDepartmentModal
 */

import React, { useState } from "react";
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
import type { DepartmentFormData, DepartmentStatus } from "../types/department";

export interface AddDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (formData: DepartmentFormData) => void;
}

export const AddDepartmentModal: React.FC<AddDepartmentModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<DepartmentStatus>("Active");
  const [createdDate, setCreatedDate] = useState<Date | undefined>(new Date());
  const [doctorCount, setDoctorCount] = useState<number | string>(10);

  const resetForm = () => {
    setName("");
    setDescription("");
    setStatus("Active");
    setCreatedDate(new Date());
    setDoctorCount(10);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      description: description.trim(),
      status,
      createdDate,
      doctorCount: Number(doctorCount) || 0,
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
      title="Add New Department"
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
            Initial Doctor / Staff Headcount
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
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Add Department
          </Button>
        </div>
      </form>
    </Modal>
  );
};
