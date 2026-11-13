/**
 * @file TaxRateModal.tsx
 * @description Modal dialog for adding or editing tax rates matching tax-rates-settings.html.
 *
 * Implements:
 * - Form validation for Tax Name and Tax Rate (%)
 * - Status switch toggle in edit mode
 * - Standardized enterprise styling tokens (rounded-xs, rounded-sm)
 *
 * @module features/settings/components/finance/tax-rates/TaxRateModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { TaxRateItem } from "../../../types/settings";

interface TaxRateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; rate: string; status: "Active" | "Inactive" }, id?: string) => void;
  item: TaxRateItem | null;
}

export const TaxRateModal: React.FC<TaxRateModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [name, setName] = useState("");
  const [rate, setRate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (item) {
        setName(item.name);
        setRate(item.rate);
        setIsActive(item.status === "Active");
      } else {
        setName("");
        setRate("");
        setIsActive(true);
      }
      setErrors({});
    }
  }, [isOpen, item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = "Tax Name is required";
    if (!rate.trim()) newErrors.rate = "Tax Rate (%) is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave(
      {
        name: name.trim(),
        rate: rate.trim().endsWith("%") ? rate.trim() : `${rate.trim()}%`,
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
      title={item ? "Edit Tax Rate" : "Add Tax Rate"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="tax-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tax Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="tax-name"
            type="text"
            placeholder="e.g. VAT, GST"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
          {errors.name && <p className="text-xs text-rose-500 font-medium">{errors.name}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tax-rate" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tax Rate (%) <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="tax-rate"
            type="text"
            placeholder="e.g. 10%"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="h-9 text-xs rounded-xs font-mono"
          />
          {errors.rate && <p className="text-xs text-rose-500 font-medium">{errors.rate}</p>}
        </div>

        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label htmlFor="tax-status" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {isActive ? "Active" : "Inactive"}
              </span>
              <Switch
                id="tax-status"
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
            {item ? "Save Changes" : "Add Tax Rate"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
