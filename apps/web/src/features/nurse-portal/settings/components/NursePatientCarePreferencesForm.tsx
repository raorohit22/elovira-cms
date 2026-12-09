/**
 * @file NursePatientCarePreferencesForm.tsx
 * @description Patient care preferences form wired to `/iam/me`.
 *
 * @module features/nurse-portal/settings/components/NursePatientCarePreferencesForm
 */

import React, { useEffect, useState } from "react";
import { Button, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  vitalsInterval: "Every 2 Hours",
  patientView: "List View",
  carePlanReminders: true,
  autoEscalate: true,
  showAllergyWarnings: true,
};

export const NursePatientCarePreferencesForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("nursePatientCarePrefs", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Patient care preferences saved");
    } catch {
      toast.error("Failed to save preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Patient Care Preferences</h2>
        <p className="text-xs text-muted-foreground">Configure default monitoring cadences, view modes, and clinical escalations</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">Default Vitals Recording Interval</label>
          <Select value={form.vitalsInterval} onValueChange={(vitalsInterval) => setForm((p) => ({ ...p, vitalsInterval }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Every 1 Hour">Every 1 Hour</SelectItem>
              <SelectItem value="Every 2 Hours">Every 2 Hours</SelectItem>
              <SelectItem value="Every 4 Hours">Every 4 Hours</SelectItem>
              <SelectItem value="Every 6 Hours">Every 6 Hours</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">Default Patient View</label>
          <Select value={form.patientView} onValueChange={(patientView) => setForm((p) => ({ ...p, patientView }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="List View">List View</SelectItem>
              <SelectItem value="Card View">Card View</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">Care Plan Reminders</h4>
            <p className="text-[11px] text-muted-foreground m-0">Get reminded about scheduled patient care plan tasks</p>
          </div>
          <Switch checked={Boolean(form.carePlanReminders)} onCheckedChange={(carePlanReminders) => setForm((p) => ({ ...p, carePlanReminders }))} />
        </div>
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">Auto-Escalate Abnormal Vitals</h4>
            <p className="text-[11px] text-muted-foreground m-0">Automatically flag critical alerts for out-of-range vitals</p>
          </div>
          <Switch checked={Boolean(form.autoEscalate)} onCheckedChange={(autoEscalate) => setForm((p) => ({ ...p, autoEscalate }))} />
        </div>
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">Show Allergy Warnings Prominently</h4>
            <p className="text-[11px] text-muted-foreground m-0">Display allergy banners prominently on patient medication cards</p>
          </div>
          <Switch checked={Boolean(form.showAllergyWarnings)} onCheckedChange={(showAllergyWarnings) => setForm((p) => ({ ...p, showAllergyWarnings }))} />
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
