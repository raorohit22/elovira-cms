/**
 * @file ChangePasswordModal.tsx
 * @description Modal dialog for updating user account password matching security-settings.html.
 *
 * Supports:
 * - Current password validation
 * - Dynamic password strength meter (Poor, Weak, Strong, Heavy)
 * - Password visibility eye toggles
 * - Confirmation matching validation
 *
 * @module features/settings/components/account/security/ChangePasswordModal
 */

import React, { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import {
  Alert,
  AlertDescription,
  Modal,
  Button,
  Input,
  Label,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Computes password strength from 0 to 4 */
  const computeStrength = (pass: string): number => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = computeStrength(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword) {
      setError("Please enter your current password");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match");
      return;
    }

    try {
      await apiClient.post("/iam/change-password", {
        currentPassword,
        newPassword,
      });
      // Success
      onSuccess();
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onClose();
    } catch (err: unknown) {
      const msg = typeof err === "object" && err !== null && "message" in err ? String((err as { message: unknown }).message) : "Failed to update password";
      setError(msg);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change Password" className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert
            variant="destructive"
            className="py-2.5 px-3 bg-rose-50 dark:bg-rose-950/30 rounded-xs border-rose-200 dark:border-rose-900"
          >
            <AlertDescription className="text-xs text-rose-600 dark:text-rose-400">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Current Password */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Current Password <span className="text-rose-500">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <Input
              type={showCurrent ? "text" : "password"}
              placeholder="••••••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="pl-9 pr-9 h-9 text-xs rounded-xs"
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setShowCurrent(!showCurrent)}
              aria-label={showCurrent ? "Hide current password" : "Show current password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-transparent"
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* New Password */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            New Password <span className="text-rose-500">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <Input
              type={showNew ? "text" : "password"}
              placeholder="••••••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="pl-9 pr-9 h-9 text-xs rounded-xs"
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setShowNew(!showNew)}
              aria-label={showNew ? "Hide new password" : "Show new password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-transparent"
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>

          {/* Password Strength Meter */}
          {newPassword && (
            <div className="space-y-1 pt-1">
              <div className="grid grid-cols-4 gap-1.5 h-1.5">
                <div
                  className={`rounded-full transition-colors ${
                    strength >= 1 ? "bg-rose-500" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
                <div
                  className={`rounded-full transition-colors ${
                    strength >= 2 ? "bg-amber-500" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
                <div
                  className={`rounded-full transition-colors ${
                    strength >= 3 ? "bg-blue-500" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
                <div
                  className={`rounded-full transition-colors ${
                    strength >= 4 ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {strength <= 1 && "Weak password"}
                {strength === 2 && "Moderate password"}
                {strength === 3 && "Strong password"}
                {strength === 4 && "Very strong password"}
              </p>
            </div>
          )}
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Use 8 or more characters with a mix of letters, numbers & symbols.
          </p>
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Confirm Password <span className="text-rose-500">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <Input
              type={showConfirm ? "text" : "password"}
              placeholder="••••••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pl-9 pr-9 h-9 text-xs rounded-xs"
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-transparent"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="rounded-sm bg-primary text-white">
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
