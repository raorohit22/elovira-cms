/**
 * @file PharmacistInventoryPreferencesForm.tsx
 * @description Pharmacist inventory preferences wired cleanly to `/iam/me` & `/clinic/pharmacy/suppliers`.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistInventoryPreferencesForm
 */

import React, { useEffect, useState } from "react";
import { Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";
import { usePharmacySuppliers } from "@/lib/hooks/use-pharmacy";

const DEFAULTS = {
  lowStockThreshold: "20",
  lowStockAlerts: true,
  expiryLeadTime: "30 Days before expiry",
  expiryAlerts: true,
  autoReorder: false,
  defaultSupplier: "",
};

export const PharmacistInventoryPreferencesForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("pharmacistInventoryPrefs", DEFAULTS);
  const { data: suppliers = [] } = usePharmacySuppliers();
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({
      ...DEFAULTS,
      ...value,
      defaultSupplier: value.defaultSupplier || suppliers[0]?.name || "",
    });
  }, [value, suppliers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Inventory preferences saved");
    } catch {
      toast.error("Failed to save inventory preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
        Inventory Preferences
      </h2>
      <div className="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Low Stock Threshold</Label></div>
          <Input type="number" min="0" value={form.lowStockThreshold} onChange={(e) => setForm((p) => ({ ...p, lowStockThreshold: e.target.value }))} className="h-8 text-xs rounded-xs" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Low Stock Alerts</Label></div>
          <div className="flex md:justify-end"><Switch checked={Boolean(form.lowStockAlerts)} onCheckedChange={(lowStockAlerts) => setForm((p) => ({ ...p, lowStockAlerts }))} /></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Expiry Alert Lead Time</Label></div>
          <Select value={form.expiryLeadTime} onValueChange={(expiryLeadTime) => setForm((p) => ({ ...p, expiryLeadTime }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["7 Days before expiry", "15 Days before expiry", "30 Days before expiry", "60 Days before expiry"].map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Expiry Alerts</Label></div>
          <div className="flex md:justify-end"><Switch checked={Boolean(form.expiryAlerts)} onCheckedChange={(expiryAlerts) => setForm((p) => ({ ...p, expiryAlerts }))} /></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Auto-Reorder</Label></div>
          <div className="flex md:justify-end"><Switch checked={Boolean(form.autoReorder)} onCheckedChange={(autoReorder) => setForm((p) => ({ ...p, autoReorder }))} /></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Default Supplier</Label></div>
          <Select value={form.defaultSupplier} onValueChange={(defaultSupplier) => setForm((p) => ({ ...p, defaultSupplier }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue placeholder="Select supplier" /></SelectTrigger>
            <SelectContent>
              {suppliers.map((s) => (<SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-sm bg-primary text-white">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
