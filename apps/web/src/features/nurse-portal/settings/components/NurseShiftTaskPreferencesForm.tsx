/**
 * @file NurseShiftTaskPreferencesForm.tsx
 * @description Shift schedule and clinical task reminders matching nurses-shift-task-preferences.html.
 *
 * @module features/nurse-portal/settings/components/NurseShiftTaskPreferencesForm
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const NurseShiftTaskPreferencesForm: React.FC = () => {
  const [preferredShift, setPreferredShift] = useState("Morning");
  const [leadTime, setLeadTime] = useState("15 Minutes before due");
  const [handoverReminders, setHandoverReminders] = useState(true);
  const [autoAssign, setAutoAssign] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Shift & task preferences saved!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Shift & Task Preferences</h2>
        <p className="text-xs text-muted-foreground">
          Manage shift rotation defaults, reminder alerts, and task dispatching
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Preferred Shift
          </label>
          <Select value={preferredShift} onValueChange={setPreferredShift}>
            <SelectTrigger className="h-8 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Morning">Morning (07:00 - 15:30)</SelectItem>
              <SelectItem value="Afternoon">Afternoon (15:00 - 23:30)</SelectItem>
              <SelectItem value="Evening">Evening (19:00 - 03:30)</SelectItem>
              <SelectItem value="Night">Night (23:00 - 07:30)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Task Reminder Lead Time
          </label>
          <Select value={leadTime} onValueChange={setLeadTime}>
            <SelectTrigger className="h-8 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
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
            <h4 className="text-xs font-semibold text-foreground mb-0.5">
              Shift Handover Reminders
            </h4>
            <p className="text-[11px] text-muted-foreground m-0">
              Prompt 30 minutes before end of shift to document and complete clinical handover notes
            </p>
          </div>
          <Switch
            checked={handoverReminders}
            onCheckedChange={setHandoverReminders}
          />
        </div>

        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">
              Auto-Assign Tasks by Availability
            </h4>
            <p className="text-[11px] text-muted-foreground m-0">
              Automatically assign incoming ward care tasks based on real-time availability status
            </p>
          </div>
          <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
