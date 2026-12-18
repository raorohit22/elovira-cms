/**
 * @file AddUserModal.tsx
 * @description Modal dialog for creating an organization user account and assigning RBAC roles.
 *
 * @module features/administration/users/components/AddUserModal
 */

import React, { useState } from "react";
import { Alert, AlertDescription, Badge, Button, Checkbox, Input, Label, Modal, Switch } from "@elovira/ui";
import type { CreateUserPayload, Role } from "@/lib/hooks/use-users";

export interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateUserPayload) => Promise<void>;
  rolesList: Role[];
  isSubmitting?: boolean;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  rolesList,
  isSubmitting = false,
}) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPassword("");
    setIsActive(true);
    setSelectedRoleIds([]);
    setErrorMsg("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId],
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setErrorMsg("Full name and work email are required.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Initial password must be at least 8 characters.");
      return;
    }
    setErrorMsg("");

    try {
      await onSubmit({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        isActive,
        roles: selectedRoleIds.length > 0 ? selectedRoleIds : ["role_member"],
      });
      resetForm();
      onClose();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Unable to create user account";
      setErrorMsg(msg);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Organization User"
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleFormSubmit} className="space-y-4">
        {errorMsg && (
          <Alert variant="destructive" className="py-2.5 px-3 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 rounded-xs">
            <AlertDescription className="text-xs text-rose-700 dark:text-rose-300">{errorMsg}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="add-user-fullname" className="text-xs font-medium">
              Full Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="add-user-fullname"
              placeholder="e.g. Dr. Priya Nair"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="add-user-email" className="text-xs font-medium">
              Work Email <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="add-user-email"
              type="email"
              placeholder="priya@clinic.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-9 text-xs rounded-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
          <div className="space-y-1.5">
            <Label htmlFor="add-user-password" className="text-xs font-medium">
              Temporary Password <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="add-user-password"
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="h-9 text-xs rounded-xs"
            />
          </div>

          <div className="flex items-center justify-between h-9 px-3 border border-slate-200 dark:border-slate-800 rounded-xs">
            <Label htmlFor="add-user-active" className="text-xs font-medium cursor-pointer">
              Account Active
            </Label>
            <Switch
              id="add-user-active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Assign Roles & Module Access
          </Label>
          <p className="text-[11px] text-slate-500">
            Select one or more roles configured under Roles & Permissions. Defaults to standard Member access if none checked.
          </p>
          <div className="max-h-52 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xs divide-y divide-slate-100 dark:divide-slate-800">
            {rolesList.map((role) => {
              const checked = selectedRoleIds.includes(role.id);
              return (
                <Label
                  key={role.id}
                  className="flex items-start gap-2.5 p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => toggleRole(role.id)}
                    className="mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {role.name}
                      </span>
                      <Badge variant="outline" className="text-[10px] rounded-xs px-1.5 py-0">
                        {role.permissions.includes("*")
                          ? "Full Access"
                          : `${role.permissions.length} grants`}
                      </Badge>
                    </div>
                    {role.description && (
                      <p className="text-[11px] text-slate-500 truncate">{role.description}</p>
                    )}
                  </div>
                </Label>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="h-8 px-3 text-xs rounded-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-8 px-4 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/90 text-white"
          >
            {isSubmitting ? "Creating..." : "Create User"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
