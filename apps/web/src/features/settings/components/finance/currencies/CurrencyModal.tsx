/**
 * @file CurrencyModal.tsx
 * @description Modal dialog for adding or editing currencies matching currencies-settings.html.
 *
 * Implements:
 * - Form validation for Currency Name, Exchange Rate, Code, Symbol
 * - "Make a default" and "Status" switches
 * - Standardized enterprise styling tokens (rounded-xs, rounded-sm)
 *
 * @module features/settings/components/finance/currencies/CurrencyModal
 */

import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Label,
  Switch,
} from "@elovira/ui";
import type { CurrencyItem } from "../../../types/settings";

interface CurrencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: {
      name: string;
      code: string;
      symbol: string;
      exchangeRate: string;
      isDefault: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => void;
  item: CurrencyItem | null;
}

export const CurrencyModal: React.FC<CurrencyModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={item ? "Edit Currency" : "Add Currency"}
    className="max-w-md"
  >
    {isOpen ? (
      <CurrencyForm
        key={item?.id ?? "new"}
        onClose={onClose}
        onSave={onSave}
        item={item}
      />
    ) : null}
  </Modal>
);

const CurrencyForm: React.FC<Omit<CurrencyModalProps, "isOpen">> = ({
  onClose,
  onSave,
  item,
}) => {
  const [name, setName] = useState(item?.name ?? "");
  const [exchangeRate, setExchangeRate] = useState(item?.exchangeRate ?? "");
  const [code, setCode] = useState(item?.code ?? "");
  const [symbol, setSymbol] = useState(item?.symbol ?? "");
  const [isDefault, setIsDefault] = useState(item ? item.isDefault : false);
  const [isActive, setIsActive] = useState(item ? item.status === "Active" : true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = "Currency Name is required";
    if (!exchangeRate.trim()) newErrors.exchangeRate = "Exchange Rate is required";
    if (!code.trim()) newErrors.code = "Code is required";
    if (!symbol.trim()) newErrors.symbol = "Symbol is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave(
      {
        name: name.trim(),
        exchangeRate: exchangeRate.trim(),
        code: code.trim().toUpperCase(),
        symbol: symbol.trim(),
        isDefault,
        status: isActive ? "Active" : "Inactive",
      },
      item?.id
    );
    onClose();
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <Label htmlFor="curr-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Currency Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="curr-name"
            type="text"
            placeholder="e.g. US Dollar, Euro"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-8.5 text-xs rounded-xs"
          />
          {errors.name && <p className="text-[11px] text-rose-500">{errors.name}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="curr-rate" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Exchange Rate <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="curr-rate"
            type="text"
            placeholder="e.g. 1.00 or 86.62"
            value={exchangeRate}
            onChange={(e) => setExchangeRate(e.target.value)}
            className="h-8.5 text-xs rounded-xs font-mono"
          />
          {errors.exchangeRate && <p className="text-[11px] text-rose-500">{errors.exchangeRate}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="curr-code" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Code <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="curr-code"
              type="text"
              placeholder="e.g. USD, EUR"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="h-8.5 text-xs rounded-xs font-mono uppercase"
            />
            {errors.code && <p className="text-[11px] text-rose-500">{errors.code}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="curr-symbol" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Symbol <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="curr-symbol"
              type="text"
              placeholder="e.g. $, €"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="h-8.5 text-xs rounded-xs"
            />
            {errors.symbol && <p className="text-[11px] text-rose-500">{errors.symbol}</p>}
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <Label htmlFor="curr-default" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Make a default
          </Label>
          <Switch
            id="curr-default"
            checked={isDefault}
            onCheckedChange={setIsDefault}
          />
        </div>

        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label htmlFor="curr-status" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {isActive ? "Active" : "Inactive"}
              </span>
              <Switch
                id="curr-status"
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
            {item ? "Save Changes" : "Add Currency"}
          </Button>
        </div>
      </form>
  );
};
