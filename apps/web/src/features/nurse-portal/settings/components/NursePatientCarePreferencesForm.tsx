/**
 * @file NursePatientCarePreferencesForm.tsx
 * @description Patient care preferences form matching nurses-patient-care-preferences.html.
 *
 * @module features/nurse-portal/settings/components/NursePatientCarePreferencesForm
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

export const NursePatientCarePreferencesForm: React.FC = () => {
  const [vitalsInterval, setVitalsInterval] = useState("Every 2 Hours");
  const [patientView, setPatientView] = useState("List View");
  const [carePlanReminders, setCarePlanReminders] = useState(true);
  const [autoEscalate, setAutoEscalate] = useState(true);
  const [showAllergyWarnings, setShowAllergyWarnings] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Patient care preferences saved!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Patient Care Preferences</h2>
        <p className="text-xs text-muted-foreground">
          Configure default monitoring cadences, view modes, and clinical escalations
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Default Vitals Recording Interval
          </label>
          <Select value={vitalsInterval} onValueChange={setVitalsInterval}>
            <SelectTrigger className="h-8 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Every 1 Hour">Every 1 Hour</SelectItem>
              <SelectItem value="Every 2 Hours">Every 2 Hours</SelectItem>
              <SelectItem value="Every 4 Hours">Every 4 Hours</SelectItem>
              <SelectItem value="Every 6 Hours">Every 6 Hours</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-foreground mb-1 block">
            Default Patient View
          </label>
          <Select value={patientView} onValueChange={setPatientView}>
            <SelectTrigger className="h-8 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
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
            <h4 className="text-xs font-semibold text-foreground mb-0.5">
              Care Plan Reminders
            </h4>
            <p className="text-[11px] text-muted-foreground m-0">
              Get reminded about scheduled patient care plan tasks
            </p>
          </div>
          <Switch
            checked={carePlanReminders}
            onCheckedChange={setCarePlanReminders}
          />
        </div>

        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">
              Auto-Escalate Abnormal Vitals
            </h4>
            <p className="text-[11px] text-muted-foreground m-0">
              Automatically flag a critical alert when vitals fall outside normal range
            </p>
          </div>
          <Switch checked={autoEscalate} onCheckedChange={setAutoEscalate} />
        </div>

        <div className="flex items-center justify-between p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-0.5">
              Show Allergy Warnings Prominently
            </h4>
            <p className="text-[11px] text-muted-foreground m-0">
              Display allergy alerts prominently on patient profiles & medication cards
            </p>
          </div>
          <Switch
            checked={showAllergyWarnings}
            onCheckedChange={setShowAllergyWarnings}
          />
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
