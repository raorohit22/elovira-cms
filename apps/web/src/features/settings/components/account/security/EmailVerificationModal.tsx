/**
 * @file EmailVerificationModal.tsx
 * @description Modal dialog for changing and verifying associated account email address matching security-settings.html.
 *
 * @module features/settings/components/account/security/EmailVerificationModal
 */

import React, { useState, useEffect } from "react";
import { Lock, Mail, Info } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EmailVerificationModalProps {
  isOpen: boolean;
  currentEmail: string;
  onClose: () => void;
  onSuccess: (newEmail: string) => void;
}

export const EmailVerificationModal: React.FC<EmailVerificationModalProps> = ({
  isOpen,
  currentEmail,
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState(currentEmail);
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setEmail(currentEmail);
  }, [currentEmail]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!newEmail.trim() || !newEmail.includes("@")) {
      setError("Please enter a valid new email address");
      return;
    }
    if (!password) {
      setError("Current password is required to authorize email address update");
      return;
    }

    onSuccess(newEmail);
    setNewEmail("");
    setPassword("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change Email Address" className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-2.5 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-xs border border-rose-200 dark:border-rose-900">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Current Email Address <span className="text-rose-500">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <Input
              type="email"
              value={email}
              disabled
              className="pl-9 h-9 text-xs rounded-xs bg-slate-50 dark:bg-slate-900 text-slate-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            New Email Address <span className="text-rose-500">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <Input
              type="email"
              placeholder="new.email@example.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xs"
              required
            />
          </div>
          <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            New email address only updated once you verified.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Current Password <span className="text-rose-500">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <Input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xs"
              required
            />
          </div>
        </div>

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
