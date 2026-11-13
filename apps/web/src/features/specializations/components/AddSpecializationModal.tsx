/**
 * @file AddSpecializationModal.tsx
 * @description Modal dialog for authoring new medical specializations.
 *
 * Implements the modal design matching #add_specialization in specializations.html:
 * - Specialization name input
 * - Description textarea
 * - Status select (Active / Inactive)
 * - Uses shared enterprise Modal primitive.
 *
 * @module features/specializations/components/AddSpecializationModal
 */

import React, { useState } from "react";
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
import type { SpecializationFormData, SpecializationStatus } from "../types/specialization";

export interface AddSpecializationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (specialization: SpecializationFormData) => void;
}

export const AddSpecializationModal: React.FC<AddSpecializationModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<SpecializationStatus>("Active");

  const resetForm = () => {
    setName("");
    setDescription("");
    setStatus("Active");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      description: description.trim(),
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
      title="Add New Specialization"
      className="sm:max-w-md flex flex-col overflow-hidden"
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1">
        {/* Form Body */}
        <div className="px-6 py-4 space-y-4">
          {/* Specialization Name */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Specialization <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              placeholder="e.g. Cardiologist"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Description
            </label>
            <Textarea
              placeholder="Brief description of the clinical specialty..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="text-sm rounded-sm resize-none"
            />
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Status <span className="text-rose-500">*</span>
            </label>
            <Select value={status} onValueChange={(val) => setStatus(val as SpecializationStatus)}>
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
            Add Specialization
          </Button>
        </div>
      </form>
    </Modal>
  );
};
