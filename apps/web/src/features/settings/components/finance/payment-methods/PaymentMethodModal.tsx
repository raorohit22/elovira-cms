/**
 * @file PaymentMethodModal.tsx
 * @description Modal dialog for adding or editing payment methods matching payment-methods-settings.html.
 *
 * Implements:
 * - Form validation for payment method name
 * - Status switch toggle when editing
 * - Standardized enterprise styling tokens (rounded-xs, rounded-sm)
 *
 * @module features/settings/components/finance/payment-methods/PaymentMethodModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { PaymentMethodItem } from "../../../types/settings";

interface PaymentMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; status: "Active" | "Inactive" }, id?: string) => void;
  item: PaymentMethodItem | null;
}

export const PaymentMethodModal: React.FC<PaymentMethodModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName(item ? item.name : "");
      setIsActive(item ? item.status === "Active" : true);
      setError("");
    }
  }, [isOpen, item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Payment method name is required");
      return;
    }

    onSave(
      {
        name: name.trim(),
        status: isActive ? "Active" : "Inactive",
      },
      item?.id
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Edit Payment Method" : "Add Payment Method"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="pm-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="pm-name"
            type="text"
            placeholder="e.g. Credit Card, UPI, PayPal"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
        </div>

        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label htmlFor="pm-status" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {isActive ? "Active" : "Inactive"}
              </span>
              <Switch
                id="pm-status"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
          </div>
        )}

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
            {item ? "Save Changes" : "Add Payment Method"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
