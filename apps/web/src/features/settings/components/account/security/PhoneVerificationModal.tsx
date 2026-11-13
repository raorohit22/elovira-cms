/**
 * @file PhoneVerificationModal.tsx
 * @description Modal dialog for changing and verifying associated account phone number matching security-settings.html.
 *
 * @module features/settings/components/account/security/PhoneVerificationModal
 */

import React, { useState, useEffect } from "react";
import { Lock, Phone, Info } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PhoneVerificationModalProps {
  isOpen: boolean;
  currentPhone: string;
  onClose: () => void;
  onSuccess: (newPhone: string) => void;
}

export const PhoneVerificationModal: React.FC<PhoneVerificationModalProps> = ({
  isOpen,
  currentPhone,
  onClose,
  onSuccess,
}) => {
  const [phone, setPhone] = useState(currentPhone);
  const [newPhone, setNewPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPhone(currentPhone);
  }, [currentPhone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!newPhone.trim()) {
      setError("Please enter a valid new phone number");
      return;
    }
    if (!password) {
      setError("Current password is required to authorize phone number update");
      return;
    }

    onSuccess(newPhone);
    setNewPhone("");
    setPassword("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change Phone Number" className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-2.5 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-xs border border-rose-200 dark:border-rose-900">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Current Phone Number <span className="text-rose-500">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Phone className="w-4 h-4" />
            </div>
            <Input
              type="text"
              value={phone}
              disabled
              className="pl-9 h-9 text-xs rounded-xs bg-slate-50 dark:bg-slate-900 text-slate-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            New Phone Number <span className="text-rose-500">*</span>
          </Label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Phone className="w-4 h-4" />
            </div>
            <Input
              type="tel"
              placeholder="+1 555-019-0000"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xs"
              required
            />
          </div>
          <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            New phone number only updated once you verified.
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
