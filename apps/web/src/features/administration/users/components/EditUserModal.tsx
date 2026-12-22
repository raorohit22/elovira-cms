/**
 * @file EditUserModal.tsx
 * @description Modal dialog for editing an organization user's status, password, and RBAC role assignments.
 *
 * @module features/administration/users/components/EditUserModal
 */

import React, { useState } from "react";
import { Alert, AlertDescription, Badge, Button, Checkbox, Input, Label, Modal, Switch } from "@elovira/ui";
import type { Role, UpdateUserPayload, User } from "@/lib/hooks/use-users";

export interface EditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSubmit: (userId: string, payload: UpdateUserPayload) => Promise<void>;
  rolesList: Role[];
  isSubmitting?: boolean;
}

interface EditUserFormProps {
  user: User;
  rolesList: Role[];
  onClose: () => void;
  onSubmit: (userId: string, payload: UpdateUserPayload) => Promise<void>;
  isSubmitting: boolean;
}

function resolveInitialRoleIds(user: User, rolesList: Role[]): string[] {
  if (user.roleIds && user.roleIds.length > 0) {
    return user.roleIds;
  }
  if (user.roleDetails && user.roleDetails.length > 0) {
    return user.roleDetails.map((r) => r.id);
  }
  const byLowerName = new Map(rolesList.map((r) => [r.name.toLowerCase(), r.id]));
  return (user.roles || [])
    .map((name) => byLowerName.get(name.toLowerCase()) || name)
    .filter(Boolean);
}

const EditUserForm: React.FC<EditUserFormProps> = ({
  user,
  rolesList,
  onClose,
  onSubmit,
  isSubmitting,
}) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [isActive, setIsActive] = useState(user.isActive);
  const [password, setPassword] = useState("");
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(() =>
    resolveInitialRoleIds(user, rolesList),
  );
  const [errorMsg, setErrorMsg] = useState("");

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId],
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg("Full name is required.");
      return;
    }
    if (password && password.length < 8) {
      setErrorMsg("New password must be at least 8 characters if provided.");
      return;
    }
    if (selectedRoleIds.length === 0) {
      setErrorMsg("At least one role must be assigned.");
      return;
    }
    setErrorMsg("");

    const payload: UpdateUserPayload = {
      fullName: fullName.trim(),
      isActive,
      roles: selectedRoleIds,
      ...(password.trim() ? { password: password.trim() } : {}),
    };

    try {
      await onSubmit(user.id, payload);
      onClose();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Unable to update user account";
      setErrorMsg(msg);
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4">
      {errorMsg && (
        <Alert variant="destructive" className="py-2.5 px-3 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 rounded-xs">
          <AlertDescription className="text-xs text-rose-700 dark:text-rose-300">{errorMsg}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <Label htmlFor="edit-user-fullname" className="text-xs font-medium">
            Full Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="edit-user-fullname"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="h-9 text-xs rounded-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-user-email" className="text-xs font-medium">
            Email (Immutable)
          </Label>
          <Input
            id="edit-user-email"
            value={user.email}
            disabled
            className="h-9 text-xs rounded-xs bg-slate-50 dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
        <div className="space-y-1.5">
          <Label htmlFor="edit-user-password" className="text-xs font-medium">
            Reset Password (Optional)
          </Label>
          <Input
            id="edit-user-password"
            type="password"
            placeholder="Leave blank to keep unchanged"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            className="h-9 text-xs rounded-xs"
          />
        </div>

        <div className="flex items-center justify-between h-9 px-3 border border-slate-200 dark:border-slate-800 rounded-xs">
          <Label htmlFor="edit-user-active" className="text-xs font-medium cursor-pointer">
            Account Active
          </Label>
          <Switch
            id="edit-user-active"
            checked={isActive}
            onCheckedChange={setIsActive}
          />
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Assigned Roles & Access Scope
        </Label>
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
          onClick={onClose}
          className="h-8 px-3 text-xs rounded-xs"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-8 px-4 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/90 text-white"
        >
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};

export const EditUserModal: React.FC<EditUserModalProps> = ({
  isOpen,
  onClose,
  user,
  onSubmit,
  rolesList,
  isSubmitting = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit User & Role Assignment"
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[85vh] overflow-y-auto"
    >
      {user ? (
        <EditUserForm
          key={user.id}
          user={user}
          rolesList={rolesList}
          onClose={onClose}
          onSubmit={onSubmit}
          isSubmitting={isSubmitting}
        />
      ) : null}
    </Modal>
  );
};
