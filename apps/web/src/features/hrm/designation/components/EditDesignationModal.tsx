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
import type {
  Designation,
  DesignationStatus,
  DesignationType,
} from "../types/designation";
import { AVAILABLE_DEPARTMENTS } from "../data/mock-designations";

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
  const [type, setType] = useState<DesignationType>("Staff");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("Nursing");
  const [status, setStatus] = useState<DesignationStatus>("Active");
  const [createdDate, setCreatedDate] = useState<Date | undefined>(new Date());
  const [description, setDescription] = useState("");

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
    if (designation) {
      setType(designation.type || "Staff");
      setName(designation.name);
      setDepartment(designation.department || "Nursing");
      setStatus(designation.status);
      setCreatedDate(parseSafeDate(designation.createdDate));
      setDescription(designation.description || "");
    }
  }, [designation]);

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
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Staff Classification
          </label>
          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="radio"
                name="edit-designation-type"
                value="Staff"
                checked={type === "Staff"}
                onChange={() => setType("Staff")}
                className="w-4 h-4 text-primary border-slate-300 focus:ring-primary"
              />
              Staff
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="radio"
                name="edit-designation-type"
                value="Doctor"
                checked={type === "Doctor"}
                onChange={() => setType("Doctor")}
                className="w-4 h-4 text-primary border-slate-300 focus:ring-primary"
              />
              Doctor
            </label>
          </div>
        </div>

        {/* Designation Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Designation Name <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. Registered Nurse"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-9 text-xs"
          />
        </div>

        {/* Department Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Department <span className="text-rose-500">*</span>
          </label>
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              {AVAILABLE_DEPARTMENTS.map((dept) => (
                <SelectItem key={dept} value={dept} className="text-xs">
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Status
          </label>
          <Select
            value={status}
            onValueChange={(val) => setStatus(val as DesignationStatus)}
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

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </label>
          <Textarea
            placeholder="Brief overview of duties and responsibilities..."
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
