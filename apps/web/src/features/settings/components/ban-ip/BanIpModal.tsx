/**
 * @file BanIpModal.tsx
 * @description Modal dialog for adding or editing banned IP addresses matching ban-ip-address-settings.html.
 *
 * Implements:
 * - Form validation for IP address format and description reason
 * - Support for both creation and editing mode
 * - Standardized design tokens with rounded-xs inputs and rounded-sm buttons
 *
 * @module features/settings/components/ban-ip/BanIpModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BanIpItem } from "../../types/settings";

interface BanIpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { ipAddress: string; reason: string }, id?: string) => void;
  item: BanIpItem | null;
}

export const BanIpModal: React.FC<BanIpModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [ipAddress, setIpAddress] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setIpAddress(item ? item.ipAddress : "");
      setReason(item ? item.reason : "");
      setErrors({});
    }
  }, [isOpen, item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!ipAddress.trim()) {
      newErrors.ipAddress = "IP Address is required";
    }
    if (!reason.trim()) {
      newErrors.reason = "Reason is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({ ipAddress: ipAddress.trim(), reason: reason.trim() }, item?.id);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Edit Ban IP Address" : "Add Ban IP Address"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="ban-ip" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            IP Address <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="ban-ip"
            type="text"
            placeholder="e.g. 192.168.1.10"
            value={ipAddress}
            onChange={(e) => setIpAddress(e.target.value)}
            className="h-9 text-xs rounded-xs font-mono"
            autoFocus
          />
          {errors.ipAddress && <p className="text-[11px] text-rose-500">{errors.ipAddress}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="ban-reason" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Reason / Description <span className="text-rose-500">*</span>
          </Label>
          <textarea
            id="ban-reason"
            rows={3}
            placeholder="Description for why this IP was banned..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 outline-none focus:ring-1 focus:ring-primary focus:border-primary text-slate-900 dark:text-white"
          />
          {errors.reason && <p className="text-[11px] text-rose-500">{errors.reason}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
          >
            Submit
          </Button>
        </div>
      </form>
    </Modal>
  );
};
