/**
 * @file BlogCategoryModal.tsx
 * @description Dialog modal for creating or editing blog categories matching blog-categories.html.
 *
 * @module features/blogs/components/categories/BlogCategoryModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BlogCategory } from "../../types/blog";

interface BlogCategoryModalProps {
  isOpen: boolean;
  category: BlogCategory | null;
  onClose: () => void;
  onSave: (data: { name: string; status: "Active" | "Inactive" }) => void;
}

export const BlogCategoryModal: React.FC<BlogCategoryModalProps> = ({
  isOpen,
  category,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");

  useEffect(() => {
    if (category) {
      setName(category.name);
      setStatus(category.status);
    } else {
      setName("");
      setStatus("Active");
    }
  }, [category, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), status });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={category ? "Edit Category" : "Add New Category"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Category Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            placeholder="e.g. Preventive Care"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-9 text-xs rounded-xs"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Status <span className="text-rose-500">*</span>
          </Label>
          <Select
            value={status}
            onValueChange={(val: "Active" | "Inactive") => setStatus(val)}
          >
            <SelectTrigger className="h-9 text-xs rounded-xs">
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="rounded-sm bg-primary text-white">
            {category ? "Save Changes" : "Add Category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
