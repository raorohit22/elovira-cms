/**
 * @file BankAccountModal.tsx
 * @description Modal dialog for adding or editing bank accounts matching bank-accounts-settings.html.
 *
 * Implements:
 * - Form validation for Bank Name, Account Number, Account Holder, Branch, ABA Number
 * - Status switch toggle for editing mode
 * - Standardized enterprise styling tokens (rounded-xs, rounded-sm)
 *
 * @module features/settings/components/finance/bank-accounts/BankAccountModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { BankAccountItem } from "../../../types/settings";

interface BankAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: {
      accountHolderName: string;
      bankName: string;
      branch: string;
      accountNumber: string;
      abaNumber: string;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => void;
  item: BankAccountItem | null;
}

export const BankAccountModal: React.FC<BankAccountModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [branch, setBranch] = useState("");
  const [abaNumber, setAbaNumber] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (item) {
        setBankName(item.bankName);
        setAccountNumber(item.accountNumber);
        setAccountHolderName(item.accountHolderName);
        setBranch(item.branch);
        setAbaNumber(item.abaNumber);
        setIsActive(item.status === "Active");
      } else {
        setBankName("");
        setAccountNumber("");
        setAccountHolderName("");
        setBranch("");
        setAbaNumber("");
        setIsActive(true);
      }
      setErrors({});
    }
  }, [isOpen, item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!bankName.trim()) newErrors.bankName = "Bank Name is required";
    if (!accountNumber.trim()) newErrors.accountNumber = "Account Number is required";
    if (!accountHolderName.trim()) newErrors.accountHolderName = "Account Holder Name is required";
    if (!branch.trim()) newErrors.branch = "Branch is required";
    if (!abaNumber.trim()) newErrors.abaNumber = "ABA Number is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave(
      {
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        accountHolderName: accountHolderName.trim(),
        branch: branch.trim(),
        abaNumber: abaNumber.trim(),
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
      title={item ? "Edit Bank Account" : "Add Bank Account"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <Label htmlFor="ba-bank-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Bank Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="ba-bank-name"
            type="text"
            placeholder="e.g. JPMorgan Chase"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="h-8.5 text-xs rounded-xs"
          />
          {errors.bankName && <p className="text-[11px] text-rose-500">{errors.bankName}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="ba-acc-number" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Account Number <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="ba-acc-number"
            type="text"
            placeholder="e.g. 9471 8424 1832"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            className="h-8.5 text-xs rounded-xs font-mono"
          />
          {errors.accountNumber && <p className="text-[11px] text-rose-500">{errors.accountNumber}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="ba-holder-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Account Holder Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="ba-holder-name"
            type="text"
            placeholder="e.g. Andrew Simons"
            value={accountHolderName}
            onChange={(e) => setAccountHolderName(e.target.value)}
            className="h-8.5 text-xs rounded-xs"
          />
          {errors.accountHolderName && <p className="text-[11px] text-rose-500">{errors.accountHolderName}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="ba-branch" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Branch <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="ba-branch"
              type="text"
              placeholder="e.g. New York"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="h-8.5 text-xs rounded-xs"
            />
            {errors.branch && <p className="text-[11px] text-rose-500">{errors.branch}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="ba-aba" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              ABA Number <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="ba-aba"
              type="text"
              placeholder="e.g. 021000021"
              value={abaNumber}
              onChange={(e) => setAbaNumber(e.target.value)}
              className="h-8.5 text-xs rounded-xs font-mono"
            />
            {errors.abaNumber && <p className="text-[11px] text-rose-500">{errors.abaNumber}</p>}
          </div>
        </div>

        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label htmlFor="ba-status" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {isActive ? "Active" : "Inactive"}
              </span>
              <Switch
                id="ba-status"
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
            {item ? "Save Changes" : "Add Bank Account"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
