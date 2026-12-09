/**
 * @file ReceptionistAppointmentPreferencesForm.tsx
 * @description Receptionist Appointment Preferences wired cleanly to `/iam/me`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistAppointmentPreferencesForm
 */

import React, { useEffect, useState } from "react";
import { Button, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  slotDuration: "30",
  reminderTime: "24",
  calendarView: "month",
  bufferTime: "10",
  allowDoubleBooking: false,
  autoConfirmOnline: true,
  sendSmsReminder: true,
  allowPatientReschedule: true,
};

export const ReceptionistAppointmentPreferencesForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("receptionistAppointmentPrefs", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Appointment preferences saved");
    } catch {
      toast.error("Failed to save preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Appointment Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Configure default scheduling policies, slot durations, and booking automation.</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <label className="text-xs font-semibold">Default Slot Duration</label>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={form.slotDuration} onValueChange={(slotDuration) => setForm((p) => ({ ...p, slotDuration }))}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["15", "30", "45", "60"].map((m) => (<SelectItem key={m} value={m}>{m} Minutes</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
          <label className="text-xs font-semibold">Reminder Lead Time (Hours)</label>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={form.reminderTime} onValueChange={(reminderTime) => setForm((p) => ({ ...p, reminderTime }))}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 Hours Before</SelectItem>
                <SelectItem value="24">24 Hours Before</SelectItem>
                <SelectItem value="48">48 Hours Before</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Auto-Confirm Online Bookings</span><Switch checked={Boolean(form.autoConfirmOnline)} onCheckedChange={(autoConfirmOnline) => setForm((p) => ({ ...p, autoConfirmOnline }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Send Automated SMS Reminders</span><Switch checked={Boolean(form.sendSmsReminder)} onCheckedChange={(sendSmsReminder) => setForm((p) => ({ ...p, sendSmsReminder }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Allow Patient Self-Rescheduling</span><Switch checked={Boolean(form.allowPatientReschedule)} onCheckedChange={(allowPatientReschedule) => setForm((p) => ({ ...p, allowPatientReschedule }))} /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-medium">Allow Overlapping Bookings</span><Switch checked={Boolean(form.allowDoubleBooking)} onCheckedChange={(allowDoubleBooking) => setForm((p) => ({ ...p, allowDoubleBooking }))} /></div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white">
          {isSaving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  );
};
