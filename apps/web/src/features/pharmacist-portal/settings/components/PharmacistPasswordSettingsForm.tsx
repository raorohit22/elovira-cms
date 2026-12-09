/**
 * @file PharmacistPasswordSettingsForm.tsx
 * @description Pharmacist password settings wired cleanly to `/iam/change-password`.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistPasswordSettingsForm
 */

import React, { useState } from "react";
import { Button, Input, Label } from "@elovira/ui";
import { toast } from "sonner";
import { useChangePassword } from "@/lib/hooks/use-iam-profile";

export const PharmacistPasswordSettingsForm: React.FC = () => {
  const changePassword = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      toast.success("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Failed to update password. Verify your current password.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg text-xs">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
        Change Password
      </h2>
      <div className="space-y-4">
        <div><Label>Current Password *</Label><Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="h-8 text-xs mt-1" required /></div>
        <div><Label>New Password *</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="h-8 text-xs mt-1" required /></div>
        <div><Label>Confirm New Password *</Label><Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-8 text-xs mt-1" required /></div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={changePassword.isPending} className="h-8 text-xs rounded-xs bg-primary text-white">
          {changePassword.isPending ? "Updating..." : "Save Password"}
        </Button>
      </div>
    </form>
  );
};
