/**
 * @file AddExpenseCategoryModal.tsx
 * @description Dialog modal for creating an expense category matching #add_new_category in expense-category.html.
 *
 * Implements:
 * - Category Name input
 * - Status selection (Active / Inactive)
 *
 * @module features/finance/expenses/components/AddExpenseCategoryModal
 */

import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CategoryStatus, ExpenseCategoryFormData } from "../types/expense";

export interface AddExpenseCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: ExpenseCategoryFormData) => void;
}

export const AddExpenseCategoryModal: React.FC<
  AddExpenseCategoryModalProps
> = ({ isOpen, onClose, onAdd }) => {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<CategoryStatus>("Active");

  const resetForm = () => {
    setName("");
    setStatus("Active");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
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
      title="New Category"
      className="sm:max-w-md"
      bodyClassName="p-5"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Category Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Category Name <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            placeholder="e.g. Medical Supplies"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-9 text-xs"
            required
          />
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Status <span className="text-rose-500">*</span>
          </label>
          <Select
            value={status}
            onValueChange={(val) => setStatus(val as CategoryStatus)}
          >
            <SelectTrigger className="h-9 text-xs">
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

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Add New Category
          </Button>
        </div>
      </form>
    </Modal>
  );
};
