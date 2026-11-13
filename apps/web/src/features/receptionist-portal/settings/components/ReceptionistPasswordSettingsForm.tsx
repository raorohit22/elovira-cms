/**
 * @file ReceptionistPasswordSettingsForm.tsx
 * @description Change Password form matching receptionist-password-settings.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistPasswordSettingsForm
 */

import React, { useState } from "react";
import { Lock, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const ReceptionistPasswordSettingsForm: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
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
    toast.success("Password changed successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Change Password</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Ensure your receptionist terminal account is secured with a strong password.
        </p>
      </div>

      {/* Current Password */}
      <div>
        <label className="text-xs font-semibold text-foreground block mb-1.5">
          Current Password <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <Input
            type={showCurrent ? "text" : "password"}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="h-9 text-xs rounded-xs pr-9"
            placeholder="Enter current password"
            required
          />
          <button
            type="button"
            onClick={() => setShowCurrent(!showCurrent)}
            className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
          >
            {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* New Password */}
      <div>
        <label className="text-xs font-semibold text-foreground block mb-1.5">
          New Password <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <Input
            type={showNew ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="h-9 text-xs rounded-xs pr-9"
            placeholder="Enter new password"
            required
          />
          <button
            type="button"
            onClick={() => setShowNew(!showNew)}
            className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
          >
            {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Confirm Password */}
      <div>
        <label className="text-xs font-semibold text-foreground block mb-1.5">
          Confirm Password <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <Input
            type={showConfirm ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="h-9 text-xs rounded-xs pr-9"
            placeholder="Re-enter new password"
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
          >
            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Requirements checklist */}
      <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
        <p className="font-semibold text-foreground flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Password Requirements:
        </p>
        <ul className="text-muted-foreground space-y-1 list-disc list-inside text-[11px]">
          <li>At least 8 characters in length</li>
          <li>At least one uppercase and one lowercase letter</li>
          <li>At least one number or special character (@, #, $, etc.)</li>
        </ul>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
          onClick={() => {
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
          }}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
        >
          <Lock className="h-3.5 w-3.5 mr-1" />
          Update Password
        </Button>
      </div>
    </form>
  );
};
