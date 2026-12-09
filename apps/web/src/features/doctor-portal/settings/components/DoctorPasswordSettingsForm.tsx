/**
 * @file DoctorPasswordSettingsForm.tsx
 * @description Doctor credential and password update form matching doctors-password-settings.html.
 *
 * @module features/doctor-portal/settings/components/DoctorPasswordSettingsForm
 */

import React, { useState } from "react";
import { Save } from "lucide-react";
import { Button, Input } from "@elovira/ui";
import { toast } from "sonner";
import { useChangePassword } from "@/lib/hooks/use-iam-profile";

export const DoctorPasswordSettingsForm: React.FC = () => {
  const changePassword = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Please enter your current password");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match");
      return;
    }
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Failed to update password. Check your current password.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg text-xs">
      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
          Change Password
        </h5>

        <div className="space-y-3.5">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Current Password <span className="text-danger">*</span>
            </label>
            <Input
              type="password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              New Password <span className="text-danger">*</span>
            </label>
            <Input
              type="password"
              placeholder="Enter new secure password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Confirm New Password <span className="text-danger">*</span>
            </label>
            <Input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>
        </div>

        {/* Requirements Box */}
        <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
          <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Password Guidelines:
          </p>
          <ul className="list-disc list-inside space-y-0.5">
            <li>Minimum 8 characters length</li>
            <li>At least one uppercase and one lowercase letter</li>
            <li>At least one number and one special character</li>
          </ul>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={changePassword.isPending}
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
        >
          <Save className="w-3.5 h-3.5 mr-1" />{" "}
          {changePassword.isPending ? "Updating..." : "Update Password"}
        </Button>
      </div>
    </form>
  );
};
