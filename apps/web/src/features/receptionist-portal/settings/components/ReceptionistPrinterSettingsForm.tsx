/**
 * @file ReceptionistPrinterSettingsForm.tsx
 * @description Printer Configuration wired cleanly to `/iam/me`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistPrinterSettingsForm
 */

import React, { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { Button, Input, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  tokenPrinter: "Thermal Token Printer",
  receiptPrinter: "System Default Printer",
  paperSize: "80mm",
  printPreview: false,
  autoCut: true,
};

export const ReceptionistPrinterSettingsForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("receptionistPrinterPrefs", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Printer settings saved");
    } catch {
      toast.error("Failed to save printer settings");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Printer Settings</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Manage thermal receipt printers, token dispensers, and page formatting.</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <label className="text-xs font-semibold">Token Printer</label>
          <div className="sm:col-span-2 max-w-sm"><Input value={form.tokenPrinter} onChange={(e) => setForm((p) => ({ ...p, tokenPrinter: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <label className="text-xs font-semibold">Receipt Printer</label>
          <div className="sm:col-span-2 max-w-sm"><Input value={form.receiptPrinter} onChange={(e) => setForm((p) => ({ ...p, receiptPrinter: e.target.value }))} className="h-9 text-xs rounded-xs" /></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <label className="text-xs font-semibold">Paper Size</label>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={form.paperSize} onValueChange={(paperSize) => setForm((p) => ({ ...p, paperSize }))}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="80mm">80mm Thermal Roll</SelectItem>
                <SelectItem value="58mm">58mm Compact Roll</SelectItem>
                <SelectItem value="A4">A4 Standard Sheet</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Show Print Preview</span><Switch checked={Boolean(form.printPreview)} onCheckedChange={(printPreview) => setForm((p) => ({ ...p, printPreview }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Auto-Cut Thermal Slip</span><Switch checked={Boolean(form.autoCut)} onCheckedChange={(autoCut) => setForm((p) => ({ ...p, autoCut }))} /></div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="h-8 text-xs rounded-xs">
          <Printer className="h-3.5 w-3.5 mr-1" /> Print Test
        </Button>
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white">
          {isSaving ? "Saving..." : "Save Printer Settings"}
        </Button>
      </div>
    </form>
  );
};
