/**
 * @file EditRoleModal.tsx
 * @description Centered Dialog modal for editing an existing Role matching #edit_role in roles-and-permissions.html.
 *
 * Implements:
 * - Role name input
 * - Role status selector (Active, Inactive)
 * - Standardized design tokens: rounded-xs, shadow-xs
 *
 * @module features/administration/roles-permissions/components/EditRoleModal
 */

import React, { useEffect, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RoleItem, RoleStatus, RoleFormData } from "../types/role";

export interface EditRoleModalProps {
  role: RoleItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, data: RoleFormData) => void;
}

export const EditRoleModal: React.FC<EditRoleModalProps> = ({
  role,
  open,
  onOpenChange,
  onSave,
}) => {
  const [roleName, setRoleName] = useState("");
  const [status, setStatus] = useState<RoleStatus>("Active");

  useEffect(() => {
    if (role) {
      setRoleName(role.name);
      setStatus(role.status);
    }
  }, [role]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role || !roleName.trim()) return;

    onSave(role.id, {
      name: roleName.trim(),
      status,
    });
    onOpenChange(false);
  };

  if (!role) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-md p-0 overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="p-5 border-b border-slate-100 dark:border-slate-800">
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
            Edit Role
          </DialogTitle>
        </DialogHeader>

        <form id="edit-role-form" onSubmit={handleSubmit} className="p-5 space-y-4">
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

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Status <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={status}
              onValueChange={(val) => setStatus(val as RoleStatus)}
            >
              <SelectTrigger className="w-full text-xs h-9 rounded-xs shadow-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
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
            form="edit-role-form"
            size="sm"
            className="text-xs h-8 bg-primary text-white rounded-xs shadow-xs"
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
