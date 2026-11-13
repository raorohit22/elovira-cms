/**
 * @file EditExpenseCategoryModal.tsx
 * @description Dialog modal for modifying an existing expense category matching #edit_new_category in expense-category.html.
 *
 * Implements:
 * - Pre-filled Category Name and Status
 * - Update state callback
 *
 * @module features/finance/expenses/components/EditExpenseCategoryModal
 */

import React, { useEffect, useState } from "react";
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
import type { CategoryStatus, ExpenseCategory } from "../types/expense";

export interface EditExpenseCategoryModalProps {
  isOpen: boolean;
  category: ExpenseCategory | null;
  onClose: () => void;
  onSave: (updated: ExpenseCategory) => void;
}

export const EditExpenseCategoryModal: React.FC<
  EditExpenseCategoryModalProps
> = ({ isOpen, category, onClose, onSave }) => {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<CategoryStatus>("Active");

  useEffect(() => {
    if (category) {
      setName(category.name);
      setStatus(category.status);
    }
  }, [category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !name.trim()) return;

    onSave({
      ...category,
      name: name.trim(),
      status,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Category"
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
            onClick={onClose}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
