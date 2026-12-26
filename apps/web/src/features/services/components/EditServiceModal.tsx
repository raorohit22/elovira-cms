/**
 * @file EditServiceModal.tsx
 * @description Modal dialog for updating existing clinic medical services.
 *
 * Implements the modal design matching #edit_service in services.html:
 * - Prepopulates service fields (Name, Department, Price, Status)
 * - Validates input and triggers callback with updated model
 * - Uses shared enterprise Modal primitive.
 *
 * @module features/services/components/EditServiceModal
 */

import React, { useMemo } from "react";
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
import { useServerDraft } from "@/hooks/useServerDraft";
import { mergeCurrentOption, useDepartmentOptions } from "@/lib/hooks/use-master-options";
import type { Service, ServiceStatus } from "../types/service";

export interface EditServiceModalProps {
  isOpen: boolean;
  service: Service | null;
  onClose: () => void;
  onSave: (updatedService: Service) => void;
}

export const EditServiceModal: React.FC<EditServiceModalProps> = ({
  isOpen,
  service,
  onClose,
  onSave,
}) => {
  const { options: deptMasterOpts } = useDepartmentOptions();
  const baseService = useMemo(
    () => ({
      name: service?.name ?? "",
      department: service?.department ?? "",
      price: service ? service.price.toString() : "",
      status: (service?.status ?? "Active") as ServiceStatus,
    }),
    [service],
  );
  const [form, setForm] = useServerDraft(baseService, `${service?.id ?? ""}-${isOpen}`);
  const { name, department, price, status } = form;
  const resolvedDepartment = department || deptMasterOpts[0]?.value || "";
  const departmentOptions = mergeCurrentOption(deptMasterOpts, resolvedDepartment);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!service || !name.trim() || !resolvedDepartment || !price) return;

    onSave({
      ...service,
      name: name.trim(),
      department: resolvedDepartment,
      price: parseFloat(price) || 0,
      status,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Service"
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
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Department */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Department <span className="text-rose-500">*</span>
            </Label>
            <Select value={resolvedDepartment} onValueChange={(v) => setForm((p) => ({ ...p, department: v }))}>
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
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Status */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Status <span className="text-rose-500">*</span>
            </Label>
            <Select value={status} onValueChange={(val) => setForm((p) => ({ ...p, status: val as ServiceStatus }))}>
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
