/**
 * @file InvoiceSettingsView.tsx
 * @description Invoice numbering, roundoff, and legal footer settings persisted via `/settings/app.invoice_settings`.
 *
 * @module features/settings/components/app/invoice-settings/InvoiceSettingsView
 */

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Button,
  Input,
  Label,
  Switch,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import { EMPTY_INVOICE_CONFIG } from "../../../constants/settings-defaults";
import type { InvoiceConfig } from "../../../types/settings";

export const InvoiceSettingsView: React.FC = () => {
  const { data: savedConfig, isLoading, isSaving, save } = useTenantSetting<InvoiceConfig>(
    "app.invoice_settings",
    EMPTY_INVOICE_CONFIG,
  );
  const [config, setConfig] = useState<InvoiceConfig>(EMPTY_INVOICE_CONFIG);

  useEffect(() => {
    if (savedConfig) setConfig({ ...EMPTY_INVOICE_CONFIG, ...savedConfig });
  }, [savedConfig]);

  const updateField = <K extends keyof InvoiceConfig>(field: K, value: InvoiceConfig[K]) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") updateField("invoiceImage", reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCancel = () => {
    setConfig({ ...EMPTY_INVOICE_CONFIG, ...savedConfig });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(config);
      toast.success("Invoice settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save invoice settings");
    }
  };

  if (isLoading && !savedConfig.invoicePrefix) {
    return <p className="text-xs text-slate-500 py-4">Loading invoice configuration...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Invoice Logo
          </Label>
          <div className="lg:col-span-9 flex items-center gap-3">
            {config.invoiceImage && (
              <img src={config.invoiceImage} alt="Invoice logo" className="h-9 w-auto rounded-xs border border-slate-200 p-0.5" />
            )}
            <Input
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="h-9 text-xs rounded-xs file:mr-3 file:py-1 file:px-2 file:rounded-xs file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Invoice Prefix
          </Label>
          <div className="lg:col-span-4">
            <Input
              type="text"
              value={config.invoicePrefix}
              onChange={(e) => updateField("invoicePrefix", e.target.value)}
              className="h-9 text-xs rounded-xs"
              placeholder="e.g. INV-"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Invoice Roundoff
          </Label>
          <div className="lg:col-span-4">
            <Select
              value={config.invoiceRoundoff || "None"}
              onValueChange={(val) => updateField("invoiceRoundoff", val)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select rule" />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="None">None</SelectItem>
                <SelectItem value="Nearest Integer">Nearest Integer</SelectItem>
                <SelectItem value="Upward 0.50">Upward 0.50</SelectItem>
                <SelectItem value="Downward 0.50">Downward 0.50</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="lg:col-span-5 flex items-center">
            <Switch
              checked={config.roundoffEnabled}
              onCheckedChange={(checked) => updateField("roundoffEnabled", checked)}
              aria-label="Toggle invoice roundoff"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Show Organization Details
          </Label>
          <div className="lg:col-span-8 flex items-center">
            <Switch
              checked={config.showCompanyDetails}
              onCheckedChange={(checked) => updateField("showCompanyDetails", checked)}
              aria-label="Toggle organization details display"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-2">
          <Label className="lg:col-span-3 text-xs font-semibold text-slate-700 dark:text-slate-300 pt-2">
            Invoice Terms
          </Label>
          <div className="lg:col-span-9">
            <textarea
              value={config.invoiceTerms}
              onChange={(e) => updateField("invoiceTerms", e.target.value)}
              rows={4}
              className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none text-slate-800 dark:text-slate-200"
              placeholder="Enter standard invoice terms and payment instructions..."
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={handleCancel} className="text-xs h-8 px-4 rounded-sm">
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSaving} className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
