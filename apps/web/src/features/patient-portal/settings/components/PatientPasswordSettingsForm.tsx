/**
 * @file PatientPasswordSettingsForm.tsx
 * @description Patient password update form matching patient-password-settings.html.
 *
 * @module features/patient-portal/settings/components/PatientPasswordSettingsForm
 */

import React, { useState } from "react";
import { KeyRound, CheckCircle2, Save } from "lucide-react";
import { Button, Input, Label } from "@elovira/ui";
import { toast } from "sonner";
import { useChangePassword } from "@/lib/hooks/use-iam-profile";

export const PatientPasswordSettingsForm: React.FC = () => {
  const changePassword = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match!");
      return;
    }
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Failed to change password. Verify your current password.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
          Change Password
        </h5>
        <p className="text-xs text-slate-500">
          Ensure your patient account is protected with a strong, distinct password.
        </p>
      </div>

      <div className="space-y-4 max-w-md">
        <div>
          <Label className="text-xs">Current Password *</Label>
          <Input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="h-8 text-xs rounded-xs mt-1"
          />
        </div>

        <div>
          <Label className="text-xs">New Password *</Label>
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="h-8 text-xs rounded-xs mt-1"
          />
        </div>

        <div>
          <Label className="text-xs">Confirm New Password *</Label>
          <Input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="h-8 text-xs rounded-xs mt-1"
          />
        </div>
      </div>

      <div className="p-4 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 max-w-md">
        <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5 text-primary" />
          Password Requirements:
        </h6>
        <ul className="text-[11px] text-slate-500 space-y-1">
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Minimum 8 characters long
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> At least one uppercase &amp; lowercase letter
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> At least one numeric digit (0-9)
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> At least one special symbol (!@#$%^&amp;*)
          </li>
        </ul>
      </div>

      <div className="flex justify-start pt-2">
        <Button
          type="submit"
          disabled={changePassword.isPending}
          className="h-8 text-xs font-semibold rounded-xs bg-primary text-white"
        >
          <Save className="w-3.5 h-3.5 mr-1" />{" "}
          {changePassword.isPending ? "Updating..." : "Update Password"}
        </Button>
      </div>
    </form>
  );
};
