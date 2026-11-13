/**
 * @file AddRoleModal.tsx
 * @description Centered Dialog modal for creating a new Role matching #add_role in roles-and-permissions.html.
 *
 * Implements:
 * - Role name input with validation
 * - Standardized design tokens: rounded-xs, shadow-xs
 * - Keyboard escape and outside click handlers
 *
 * @module features/administration/roles-permissions/components/AddRoleModal
 */

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { RoleFormData } from "../types/role";

export interface AddRoleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (data: RoleFormData) => void;
}

export const AddRoleModal: React.FC<AddRoleModalProps> = ({
  open,
  onOpenChange,
  onAdd,
}) => {
  const [roleName, setRoleName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return;

    onAdd({
      name: roleName.trim(),
      status: "Active",
    });
    setRoleName("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-0 overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="p-5 border-b border-slate-100 dark:border-slate-800">
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
            New Role
          </DialogTitle>
        </DialogHeader>

        <form id="add-role-form" onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Role <span className="text-rose-500">*</span>
            </Label>
            <Input
              className="text-xs h-9 rounded-xs shadow-xs"
              placeholder="Enter role name"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              required
            />
          </div>
        </form>

        <DialogFooter className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-row justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs h-8 rounded-xs shadow-xs"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-role-form"
            size="sm"
            className="text-xs h-8 bg-primary text-white rounded-xs shadow-xs"
          >
            Add New Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
