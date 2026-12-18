/**
 * @file ReceptionistPasswordSettingsForm.tsx
 * @description Change Password form wired cleanly to `/iam/change-password`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistPasswordSettingsForm
 */

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button, Input, toast, Label } from "@elovira/ui";
import { useChangePassword } from "@/lib/hooks/use-iam-profile";

export const ReceptionistPasswordSettingsForm: React.FC = () => {
  const changePassword = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Failed to update password. Verify your current password.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Change Password</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Ensure your receptionist terminal account is secured with a strong password.</p>
      </div>
      <div>
        <Label className="text-xs font-semibold block mb-1.5">Current Password *</Label>
        <div className="relative">
          <Input type={showCurrent ? "text" : "password"} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="h-9 text-xs rounded-xs pr-9" required />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setShowCurrent(!showCurrent)}
            aria-label={showCurrent ? "Hide current password" : "Show current password"}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:bg-transparent"
          >
            {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      <div><Label className="text-xs font-semibold block mb-1.5">New Password *</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="h-9 text-xs rounded-xs" required /></div>
      <div><Label className="text-xs font-semibold block mb-1.5">Confirm New Password *</Label><Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-9 text-xs rounded-xs" required /></div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={changePassword.isPending} className="h-8 text-xs rounded-xs bg-primary text-white">
          {changePassword.isPending ? "Updating..." : "Update Password"}
        </Button>
      </div>
    </form>
  );
};
