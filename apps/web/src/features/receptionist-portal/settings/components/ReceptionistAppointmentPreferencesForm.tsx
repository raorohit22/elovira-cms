/**
 * @file ReceptionistAppointmentPreferencesForm.tsx
 * @description Receptionist Appointment Preferences form matching receptionist-appointment-preferences.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistAppointmentPreferencesForm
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

export const ReceptionistAppointmentPreferencesForm: React.FC = () => {
  const [slotDuration, setSlotDuration] = useState("30");
  const [reminderTime, setReminderTime] = useState("24");
  const [calendarView, setCalendarView] = useState("month");
  const [bufferTime, setBufferTime] = useState("10");
  const [allowDoubleBooking, setAllowDoubleBooking] = useState(false);
  const [autoConfirmOnline, setAutoConfirmOnline] = useState(true);
  const [sendSmsReminder, setSendSmsReminder] = useState(true);
  const [allowPatientReschedule, setAllowPatientReschedule] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Appointment preferences updated successfully!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Appointment Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Configure default scheduling policies, slot durations, and booking automation.
        </p>
      </div>

      <div className="space-y-5">
        {/* Slot Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Default Slot Duration
            </label>
            <span className="text-[11px] text-muted-foreground">
              Standard booking duration per doctor consultation
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={slotDuration} onValueChange={setSlotDuration}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="15">15 Minutes</SelectItem>
                <SelectItem value="30">30 Minutes (Recommended)</SelectItem>
                <SelectItem value="45">45 Minutes</SelectItem>
                <SelectItem value="60">60 Minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Reminder Lead Time */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Reminder Lead Time
            </label>
            <span className="text-[11px] text-muted-foreground">
              When automated reminder notifications should be dispatched
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={reminderTime} onValueChange={setReminderTime}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select hours" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="2">2 Hours Before</SelectItem>
                <SelectItem value="12">12 Hours Before</SelectItem>
                <SelectItem value="24">24 Hours Before (Standard)</SelectItem>
                <SelectItem value="48">48 Hours Before</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Default Calendar View */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Default Calendar View
            </label>
            <span className="text-[11px] text-muted-foreground">
              Initial layout when opening the appointment calendar
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={calendarView} onValueChange={setCalendarView}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select view" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="month">Month View</SelectItem>
                <SelectItem value="week">Week View</SelectItem>
                <SelectItem value="day">Day Schedule View</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Buffer Time */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-foreground block">
              Buffer Between Appointments
            </label>
            <span className="text-[11px] text-muted-foreground">
              Sanitization and patient handover time allowance
            </span>
          </div>
          <div className="sm:col-span-2 max-w-xs">
            <Select value={bufferTime} onValueChange={setBufferTime}>
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue placeholder="Select buffer" />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="0">None</SelectItem>
                <SelectItem value="5">5 Minutes</SelectItem>
                <SelectItem value="10">10 Minutes</SelectItem>
                <SelectItem value="15">15 Minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Allow Double Booking</p>
              <p className="text-[11px] text-muted-foreground">
                Permit two concurrent appointments in the same doctor slot
              </p>
            </div>
            <Switch
              checked={allowDoubleBooking}
              onCheckedChange={setAllowDoubleBooking}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Auto-Confirm Online Bookings</p>
              <p className="text-[11px] text-muted-foreground">
                Automatically confirm patient bookings without manual receptionist triage
              </p>
            </div>
            <Switch
              checked={autoConfirmOnline}
              onCheckedChange={setAutoConfirmOnline}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Send SMS Reminder</p>
              <p className="text-[11px] text-muted-foreground">
                Trigger cellular SMS dispatch alongside email confirmation
              </p>
            </div>
            <Switch
              checked={sendSmsReminder}
              onCheckedChange={setSendSmsReminder}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Allow Patient Self-Reschedule</p>
              <p className="text-[11px] text-muted-foreground">
                Allow patients to alter their booking up to 4 hours in advance
              </p>
            </div>
            <Switch
              checked={allowPatientReschedule}
              onCheckedChange={setAllowPatientReschedule}
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs"
          onClick={() => toast.info("Settings reset")}
        >
          Reset to Default
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
        >
          Save Preferences
        </Button>
      </div>
    </form>
  );
};
