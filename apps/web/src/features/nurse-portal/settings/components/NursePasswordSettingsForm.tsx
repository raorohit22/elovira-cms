/**
 * @file NursePasswordSettingsForm.tsx
 * @description Nurse change password settings form matching nurses-password-settings.html.
 *
 * @module features/nurse-portal/settings/components/NursePasswordSettingsForm
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const NursePasswordSettingsForm: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters!");
      return;
    }
    toast.success("Password changed successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Change Password</h2>
        <p className="text-xs text-muted-foreground">
          Update your secure clinical access password
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Current Password <span className="text-destructive">*</span>
          </label>
          <Input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="h-8 text-xs rounded-xs"
            placeholder="Enter current password"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            New Password <span className="text-destructive">*</span>
          </label>
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="h-8 text-xs rounded-xs"
            placeholder="Enter new password (min. 8 chars)"
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Confirm New Password <span className="text-destructive">*</span>
          </label>
          <Input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="h-8 text-xs rounded-xs"
            placeholder="Re-enter new password"
            required
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95"
        >
          Update Password
        </Button>
      </div>
    </form>
  );
};
