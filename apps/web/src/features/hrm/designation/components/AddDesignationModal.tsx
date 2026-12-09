/**
 * @file AddDesignationModal.tsx
 * @description Centered Modal dialog for creating a new designation/role.
 * Replaces #add_designation in designation.html.
 *
 * Implements:
 * - Staff Type radio selection (Staff vs Doctor)
 * - Designation Name input with validation
 * - Department selection dropdown
 * - Status selector (Active / Inactive)
 * - Standardized DatePicker for Created Date
 * - Description textarea
 *
 * @module features/hrm/designation/components/AddDesignationModal
 */

import React, { useEffect, useMemo, useState } from "react";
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
} from "@elovira/ui";
import { useClinicDepartmentsList } from "@/lib/hooks/use-hrm";
import type {
  DesignationFormData,
  DesignationStatus,
  DesignationType,
} from "../types/designation";

export interface AddDesignationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (formData: DesignationFormData) => void;
}

export const AddDesignationModal: React.FC<AddDesignationModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const { data: deptRows = [] } = useClinicDepartmentsList();
  const departmentOptions = useMemo(
    () => deptRows.map((d) => d.department_name).filter(Boolean),
    [deptRows],
  );

  const [type, setType] = useState<DesignationType>("Staff");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState<DesignationStatus>("Active");
  const [createdDate, setCreatedDate] = useState<Date | undefined>(new Date());
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!department && departmentOptions[0]) {
      setDepartment(departmentOptions[0]);
    }
  }, [departmentOptions, department]);

  const resetForm = () => {
    setType("Staff");
    setName("");
    setDepartment(departmentOptions[0] || "");
    setStatus("Active");
    setCreatedDate(new Date());
    setDescription("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      department,
      type,
      description: description.trim(),
      status,
      createdDate,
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
      title="Add New Designation"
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
                name="designation-type"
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
                name="designation-type"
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
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-xs h-9 px-4 rounded-sm border-slate-200 dark:border-slate-700"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-9 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
          >
            Add Designation
          </Button>
        </div>
      </form>
    </Modal>
  );
};
