/**
 * @file PharmacistPrinterSettingsForm.tsx
 * @description Pharmacist printer hardware settings wired cleanly to `/iam/me`.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistPrinterSettingsForm
 */

import React, { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  prescriptionPrinter: "System Default Printer",
  labelPrinter: "Thermal Label Printer",
  paperSize: "A4",
  printPreview: true,
};

export const PharmacistPrinterSettingsForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("pharmacistPrinter", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Printer configuration saved");
    } catch {
      toast.error("Failed to save printer configuration");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
        Printer Settings
      </h2>
      <div className="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Prescription Printer</Label></div>
          <Input value={form.prescriptionPrinter} onChange={(e) => setForm((p) => ({ ...p, prescriptionPrinter: e.target.value }))} className="h-8 text-xs rounded-xs" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Label Printer</Label></div>
          <Input value={form.labelPrinter} onChange={(e) => setForm((p) => ({ ...p, labelPrinter: e.target.value }))} className="h-8 text-xs rounded-xs" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Paper Size</Label></div>
          <Select value={form.paperSize} onValueChange={(paperSize) => setForm((p) => ({ ...p, paperSize }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["A4", "A5", "Letter", "Thermal 50x25mm"].map((s) => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Show Print Preview</Label></div>
          <div className="flex md:justify-end"><Switch checked={Boolean(form.printPreview)} onCheckedChange={(printPreview) => setForm((p) => ({ ...p, printPreview }))} /></div>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="h-8 text-xs rounded-xs">
          <Printer className="w-3.5 h-3.5 mr-1" /> Print Test
        </Button>
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white">
          {isSaving ? "Saving..." : "Save Configuration"}
        </Button>
      </div>
    </form>
  );
};
