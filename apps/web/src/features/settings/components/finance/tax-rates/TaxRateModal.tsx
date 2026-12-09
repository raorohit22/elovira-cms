/**
 * @file TaxRateModal.tsx
 * @description Modal dialog for authoring regional GST / VAT / sales tax rules against `/regional/tax-rules`.
 * @module features/settings/components/finance/tax-rates/TaxRateModal
 */

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export interface TaxRuleFormItem {
  id?: string;
  ruleName: string;
  countryCode: string;
  taxType: string;
  ratePercent: string;
  hsnSacCode: string;
  isInterState: boolean;
}

interface TaxRateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: TaxRuleFormItem, id?: string) => Promise<void> | void;
  item: TaxRuleFormItem | null;
}

export const TaxRateModal: React.FC<TaxRateModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [ruleName, setRuleName] = useState("");
  const [countryCode, setCountryCode] = useState("IN");
  const [taxType, setTaxType] = useState("GST_CGST");
  const [ratePercent, setRatePercent] = useState("");
  const [hsnSacCode, setHsnSacCode] = useState("999311");
  const [isInterState, setIsInterState] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (item) {
      setRuleName(item.ruleName);
      setCountryCode(item.countryCode || "IN");
      setTaxType(item.taxType || "GST_CGST");
      setRatePercent(item.ratePercent);
      setHsnSacCode(item.hsnSacCode || "");
      setIsInterState(Boolean(item.isInterState));
    } else {
      setRuleName("");
      setCountryCode("IN");
      setTaxType("GST_CGST");
      setRatePercent("9");
      setHsnSacCode("999311");
      setIsInterState(false);
    }
    setErrors({});
  }, [isOpen, item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const parsedRate = parseFloat(ratePercent.replace("%", "").trim());

    if (!ruleName.trim()) nextErrors.ruleName = "Rule Name is required";
    if (Number.isNaN(parsedRate) || parsedRate < 0 || parsedRate > 100) {
      nextErrors.ratePercent = "Enter a valid rate percentage (0 - 100)";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    await onSave(
      {
        ruleName: ruleName.trim(),
        countryCode: countryCode.trim().toUpperCase(),
        taxType,
        ratePercent: String(parsedRate),
        hsnSacCode: hsnSacCode.trim(),
        isInterState,
      },
      item?.id,
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Edit Regional Tax Rule" : "Add Regional Tax Rule"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <Label htmlFor="tax-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tax Rule Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="tax-name"
            placeholder="e.g. Healthcare Diagnostics GST 18%"
            value={ruleName}
            onChange={(e) => setRuleName(e.target.value)}
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
          {errors.ruleName && <p className="text-xs text-rose-500">{errors.ruleName}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Jurisdiction
            </Label>
            <Select value={countryCode} onValueChange={setCountryCode}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IN">India (IN)</SelectItem>
                <SelectItem value="AE">UAE (AE)</SelectItem>
                <SelectItem value="SA">Saudi Arabia (SA)</SelectItem>
                <SelectItem value="US">United States (US)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tax Type
            </Label>
            <Select value={taxType} onValueChange={setTaxType}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GST_CGST">CGST</SelectItem>
                <SelectItem value="GST_SGST">SGST</SelectItem>
                <SelectItem value="GST_IGST">IGST</SelectItem>
                <SelectItem value="VAT">VAT</SelectItem>
                <SelectItem value="SALES_TAX">Sales Tax</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="tax-rate" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Rate (%) <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="tax-rate"
              placeholder="e.g. 18"
              value={ratePercent}
              onChange={(e) => setRatePercent(e.target.value)}
              className="h-9 text-xs rounded-xs font-mono"
            />
            {errors.ratePercent && <p className="text-xs text-rose-500">{errors.ratePercent}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="tax-hsn" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              HSN / SAC Code
            </Label>
            <Input
              id="tax-hsn"
              placeholder="e.g. 999311"
              value={hsnSacCode}
              onChange={(e) => setHsnSacCode(e.target.value)}
              className="h-9 text-xs rounded-xs font-mono"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <Label htmlFor="tax-inter" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Inter-State Supply (IGST)
          </Label>
          <Switch id="tax-inter" checked={isInterState} onCheckedChange={setIsInterState} />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8 px-4 rounded-sm">
            Cancel
          </Button>
          <Button type="submit" size="sm" className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium">
            {item?.id ? "Save Changes" : "Add Tax Rate"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
