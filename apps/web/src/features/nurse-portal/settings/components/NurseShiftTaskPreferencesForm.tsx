/**
 * @file NurseShiftTaskPreferencesForm.tsx
 * @description Shift schedule & task reminder preferences wired to `/iam/me`.
 *
 * @module features/nurse-portal/settings/components/NurseShiftTaskPreferencesForm
 */

import React, { useEffect, useState } from "react";
import { Button, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  preferredShift: "Morning",
  leadTime: "15 Minutes before due",
  handoverReminders: true,
  autoAssign: false,
};

export const NurseShiftTaskPreferencesForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("nurseShiftPrefs", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Shift & task preferences saved");
    } catch {
      toast.error("Failed to save preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Shift &amp; Task Preferences</h2>
        <p className="text-xs text-muted-foreground">Manage shift rotation defaults, reminder alerts, and task dispatching</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">Preferred Shift</label>
          <Select value={form.preferredShift} onValueChange={(preferredShift) => setForm((p) => ({ ...p, preferredShift }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Morning">Morning (07:00 - 15:30)</SelectItem>
              <SelectItem value="Afternoon">Afternoon (15:00 - 23:30)</SelectItem>
              <SelectItem value="Evening">Evening (19:00 - 03:30)</SelectItem>
              <SelectItem value="Night">Night (23:00 - 07:30)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">Task Reminder Lead Time</label>
          <Select value={form.leadTime} onValueChange={(leadTime) => setForm((p) => ({ ...p, leadTime }))}>
            <SelectTrigger className="h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="10 Minutes before due">10 Minutes before due</SelectItem>
              <SelectItem value="15 Minutes before due">15 Minutes before due</SelectItem>
              <SelectItem value="30 Minutes before due">30 Minutes before due</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">Shift Handover Reminders</h4>
            <p className="text-[11px] text-muted-foreground m-0">Prompt before end of shift to complete handover notes</p>
          </div>
          <Switch checked={Boolean(form.handoverReminders)} onCheckedChange={(handoverReminders) => setForm((p) => ({ ...p, handoverReminders }))} />
        </div>
        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">Auto-Assign Tasks by Availability</h4>
            <p className="text-[11px] text-muted-foreground m-0">Automatically assign incoming ward tasks based on availability</p>
          </div>
          <Switch checked={Boolean(form.autoAssign)} onCheckedChange={(autoAssign) => setForm((p) => ({ ...p, autoAssign }))} />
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
