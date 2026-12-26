/**
 * @file AddServiceModal.tsx
 * @description Modal dialog for authoring new clinic medical services.
 *
 * Implements the modal design matching #add_service in services.html:
 * - Service Name input
 * - Department selection (General Medicine, Dentistry, Ophthalmology, etc.)
 * - Price specification
 * - Status setting (Active / Inactive)
 * - Uses shared enterprise Modal primitive with smooth centered animation.
 *
 * @module features/services/components/AddServiceModal
 */

import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import type { ServiceFormData, ServiceStatus } from "../types/service";
import { mergeCurrentOption, useDepartmentOptions } from "@/lib/hooks/use-master-options";

export interface AddServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (service: ServiceFormData) => void;
}

export const AddServiceModal: React.FC<AddServiceModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const { options: deptMasterOpts } = useDepartmentOptions();
  const [name, setName] = useState("");
  const [department, setDepartment] = useState<string>("");
  const resolvedDepartment = department || deptMasterOpts[0]?.value || "";
  const departmentOptions = mergeCurrentOption(deptMasterOpts, resolvedDepartment);
  const [price, setPrice] = useState<string>("");
  const [status, setStatus] = useState<ServiceStatus>("Active");

  const resetForm = () => {
    setName("");
    setDepartment("");
    setPrice("");
    setStatus("Active");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !resolvedDepartment || !price) return;

    onAdd({
      name: name.trim(),
      department: resolvedDepartment,
      price: parseFloat(price) || 0,
      status,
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
      title="New Service"
      className="sm:max-w-md flex flex-col overflow-hidden"
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1">
        {/* Form Body */}
        <div className="px-6 py-4 space-y-4">
          {/* Service Name */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Service Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              placeholder="e.g. General Consultation"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Department */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Department <span className="text-rose-500">*</span>
            </Label>
            <Select value={resolvedDepartment} onValueChange={setDepartment}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {departmentOptions.map((dept) => (
                  <SelectItem key={dept.value} value={dept.value}>
                    {dept.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Price */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Price ($) <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="number"
              min="0"
              step="any"
              required
              placeholder="e.g. 200"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Status */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Status <span className="text-rose-500">*</span>
            </Label>
            <Select value={status} onValueChange={(val) => setStatus(val as ServiceStatus)}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/50">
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
            Add New Service
          </Button>
        </div>
      </form>
    </Modal>
  );
};
