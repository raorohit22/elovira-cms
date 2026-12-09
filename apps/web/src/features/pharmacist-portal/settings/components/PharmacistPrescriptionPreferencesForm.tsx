/**
 * @file PharmacistPrescriptionPreferencesForm.tsx
 * @description Pharmacist prescription preferences wired cleanly to `/iam/me`.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistPrescriptionPreferencesForm
 */

import React, { useEffect, useState } from "react";
import { Button, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Textarea } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  duration: "30 Days",
  autoRefill: true,
  reminderLeadTime: "5 Days before expiry",
  allowGeneric: true,
  notes: "Take as directed by prescribing physician.",
};

export const PharmacistPrescriptionPreferencesForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("pharmacistRxPrefs", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Prescription preferences saved");
    } catch {
      toast.error("Failed to save preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
        Prescription Preferences
      </h2>
      <div className="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Default Prescription Duration</Label></div>
          <Select value={form.duration} onValueChange={(duration) => setForm((p) => ({ ...p, duration }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["7 Days", "14 Days", "30 Days", "60 Days", "90 Days"].map((d) => (<SelectItem key={d} value={d}>{d}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Auto-Refill Reminders</Label></div>
          <div className="flex md:justify-end"><Switch checked={Boolean(form.autoRefill)} onCheckedChange={(autoRefill) => setForm((p) => ({ ...p, autoRefill }))} /></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Allow Generic Substitution</Label></div>
          <div className="flex md:justify-end"><Switch checked={Boolean(form.allowGeneric)} onCheckedChange={(allowGeneric) => setForm((p) => ({ ...p, allowGeneric }))} /></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div><Label>Default Refill Lead Time</Label></div>
          <Select value={form.reminderLeadTime} onValueChange={(reminderLeadTime) => setForm((p) => ({ ...p, reminderLeadTime }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["3 Days before expiry", "5 Days before expiry", "7 Days before expiry"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Default Label Counseling Note</Label>
          <Textarea value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} className="mt-1 text-xs" rows={3} />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white">
          {isSaving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  );
};
