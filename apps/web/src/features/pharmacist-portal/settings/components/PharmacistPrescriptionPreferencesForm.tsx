/**
 * @file PharmacistPrescriptionPreferencesForm.tsx
 * @description Pharmacist prescription preferences form matching pharmacist-prescription-preferences.html.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistPrescriptionPreferencesForm
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const PharmacistPrescriptionPreferencesForm: React.FC = () => {
  const [duration, setDuration] = useState("30 Days");
  const [autoRefill, setAutoRefill] = useState(true);
  const [reminderLeadTime, setReminderLeadTime] = useState("5 Days before expiry");
  const [allowGeneric, setAllowGeneric] = useState(true);
  const [notes, setNotes] = useState(
    "Take with full glass of water. Complete entire course unless advised by physician."
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Prescription preferences updated successfully.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
          Prescription Preferences
        </h2>
      </div>

      <div className="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Default Prescription Duration
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Standard initial dispensing cycle length
            </p>
          </div>
          <div>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="7 Days" className="text-xs">7 Days</SelectItem>
                <SelectItem value="14 Days" className="text-xs">14 Days</SelectItem>
                <SelectItem value="30 Days" className="text-xs">30 Days</SelectItem>
                <SelectItem value="60 Days" className="text-xs">60 Days</SelectItem>
                <SelectItem value="90 Days" className="text-xs">90 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Auto-Refill Reminders
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Automatically trigger SMS/App reminder to patient
            </p>
          </div>
          <div className="flex justify-start md:justify-end">
            <Switch checked={autoRefill} onCheckedChange={setAutoRefill} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Default Refill Reminder Lead Time
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Days in advance to prompt patient for renewal
            </p>
          </div>
          <div>
            <Select value={reminderLeadTime} onValueChange={setReminderLeadTime}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="3 Days before expiry" className="text-xs">
                  3 Days before expiry
                </SelectItem>
                <SelectItem value="5 Days before expiry" className="text-xs">
                  5 Days before expiry
                </SelectItem>
                <SelectItem value="7 Days before expiry" className="text-xs">
                  7 Days before expiry
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Allow Generic Substitution
            </Label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Permit bioequivalent generic drug when brand is out of stock
            </p>
          </div>
          <div className="flex justify-start md:justify-end">
            <Switch checked={allowGeneric} onCheckedChange={setAllowGeneric} />
          </div>
        </div>

        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Default Pharmacy Notes &amp; Label Instructions
          </Label>
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add default instructions shown on every prescription label..."
            className="text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-xs h-8 rounded-sm border-slate-200 dark:border-slate-800"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="text-xs h-8 rounded-sm bg-primary text-white hover:bg-primary/90"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
