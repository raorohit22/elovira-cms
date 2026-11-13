/**
 * @file AppointmentSettingsView.tsx
 * @description Clinic Appointment Settings configuration view matching appointment-settings.html.
 * Manages automated appointment notifications, reminder cadences, manual reminder templates, and booking auto-responses.
 *
 * @module features/settings/components/clinic/appointment/AppointmentSettingsView
 */

import React, { useState } from "react";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INITIAL_APPOINTMENT_SETTINGS } from "../../../data/mock-settings-data";
import type {
  AppointmentSettingsConfig,
  AppointmentReminderItem,
} from "../../../types/settings";

export const AppointmentSettingsView: React.FC = () => {
  const [config, setConfig] = useState<AppointmentSettingsConfig>(INITIAL_APPOINTMENT_SETTINGS);

  /** Updates top-level config property */
  const updateConfig = <K extends keyof AppointmentSettingsConfig>(
    field: K,
    value: AppointmentSettingsConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  /** Adds a new reminder row */
  const handleAddReminder = () => {
    const newReminder: AppointmentReminderItem = {
      id: `ar-${Date.now()}`,
      type: "Email",
      template: "Appointment Reminder",
      daysBefore: "01",
    };
    setConfig((prev) => ({
      ...prev,
      automaticReminders: [...prev.automaticReminders, newReminder],
    }));
  };

  /** Removes a reminder row */
  const handleRemoveReminder = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      automaticReminders: prev.automaticReminders.filter((r) => r.id !== id),
    }));
  };

  /** Updates fields within a specific reminder row */
  const handleUpdateReminder = (
    id: string,
    field: keyof AppointmentReminderItem,
    value: any
  ) => {
    setConfig((prev) => ({
      ...prev,
      automaticReminders: prev.automaticReminders.map((r) =>
        r.id === id ? { ...r, [field]: value } : r
      ),
    }));
  };

  /** Cancel changes */
  const handleCancel = () => {
    setConfig(INITIAL_APPOINTMENT_SETTINGS);
  };

  /** Save changes */
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real application, persist settings to API
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Automated Notification Toggles */}
      <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between gap-4">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Automatically notify clients about upcoming appointments.
          </Label>
          <Switch
            checked={config.autoNotifyUpcoming}
            onCheckedChange={(val) => updateConfig("autoNotifyUpcoming", val)}
            aria-label="Toggle upcoming appointment notifications"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Reminders for weekend appointments go out on Friday.
          </Label>
          <Switch
            checked={config.weekendRemindersOnFriday}
            onCheckedChange={(val) => updateConfig("weekendRemindersOnFriday", val)}
            aria-label="Toggle weekend Friday reminders"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Appointments auto-cancel if clients reply 'No' or 'Cancel' to reminders.
          </Label>
          <Switch
            checked={config.autoCancelOnNoOrCancel}
            onCheckedChange={(val) => updateConfig("autoCancelOnNoOrCancel", val)}
            aria-label="Toggle appointment auto cancellation"
          />
        </div>
      </div>

      {/* Automatic Reminders Cadence Section */}
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
            Automatic Reminders
          </h6>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAddReminder}
            className="text-xs h-7 px-2.5 rounded-sm gap-1 border-slate-200 dark:border-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Reminder
          </Button>
        </div>

        <div className="space-y-3">
          {config.automaticReminders.map((reminder, index) => (
            <div
              key={reminder.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-2.5 rounded-xs bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800"
            >
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 w-20 shrink-0">
                Reminder {index + 1}
              </span>

              <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto">
                {/* Channel Select */}
                <Select
                  value={reminder.type}
                  onValueChange={(val) => handleUpdateReminder(reminder.id, "type", val)}
                >
                  <SelectTrigger className="h-8 w-24 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xs">
                    <SelectItem value="Email">Email</SelectItem>
                    <SelectItem value="SMS">SMS</SelectItem>
                  </SelectContent>
                </Select>

                {/* Template Select */}
                <Select
                  value={reminder.template}
                  onValueChange={(val) => handleUpdateReminder(reminder.id, "template", val)}
                >
                  <SelectTrigger className="h-8 min-w-[160px] text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xs">
                    <SelectItem value="Appointment Reminder">Appointment Reminder</SelectItem>
                    <SelectItem value="Welcome Email">Welcome Email</SelectItem>
                    <SelectItem value="Appointment Confirmation">Appointment Confirmation</SelectItem>
                    <SelectItem value="Appointment Rescheduled">Appointment Rescheduled</SelectItem>
                    <SelectItem value="Appointment Cancelled">Appointment Cancelled</SelectItem>
                    <SelectItem value="Test Result Notification">Test Result Notification</SelectItem>
                  </SelectContent>
                </Select>

                {/* Days Before Select */}
                <Select
                  value={reminder.daysBefore}
                  onValueChange={(val) => handleUpdateReminder(reminder.id, "daysBefore", val)}
                >
                  <SelectTrigger className="h-8 w-16 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xs">
                    <SelectItem value="01">01</SelectItem>
                    <SelectItem value="02">02</SelectItem>
                    <SelectItem value="03">03</SelectItem>
                    <SelectItem value="05">05</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                  </SelectContent>
                </Select>

                <span className="text-xs text-slate-500 whitespace-nowrap">
                  Days Before
                </span>

                {/* Action Buttons */}
                <div className="flex items-center gap-1 ml-auto">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-xs border border-slate-200 dark:border-slate-700"
                    aria-label="Edit reminder"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                  </Button>
                  {config.automaticReminders.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveReminder(reminder.id)}
                      className="h-7 w-7 rounded-xs border border-slate-200 dark:border-slate-700 hover:text-rose-600"
                      aria-label="Delete reminder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual Reminders Section */}
      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Manual Reminders
        </h6>

        {/* SMS Reminder Template */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            SMS Reminder Template
          </Label>
          <div className="lg:col-span-7 flex items-center gap-2">
            <Select
              value={config.smsReminderTemplate}
              onValueChange={(val) => updateConfig("smsReminderTemplate", val)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs flex-1">
                <SelectValue placeholder="Select template" />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Appointment Reminder">Appointment Reminder</SelectItem>
                <SelectItem value="Appointment Confirmation">Appointment Confirmation</SelectItem>
                <SelectItem value="Appointment Rescheduled">Appointment Rescheduled</SelectItem>
                <SelectItem value="Appointment Cancellation">Appointment Cancellation</SelectItem>
                <SelectItem value="Test Results Notification">Test Results Notification</SelectItem>
                <SelectItem value="Follow-Up Reminder">Follow-Up Reminder</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xs border-slate-200 dark:border-slate-800 shrink-0"
              aria-label="Edit SMS template"
            >
              <Edit2 className="w-3.5 h-3.5 text-slate-500" />
            </Button>
          </div>
        </div>

        {/* Email Reminder Template */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Email Reminder Template
          </Label>
          <div className="lg:col-span-7 flex items-center gap-2">
            <Select
              value={config.emailReminderTemplate}
              onValueChange={(val) => updateConfig("emailReminderTemplate", val)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs flex-1">
                <SelectValue placeholder="Select template" />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Appointment Reminder">Appointment Reminder</SelectItem>
                <SelectItem value="Welcome Email">Welcome Email</SelectItem>
                <SelectItem value="Appointment Confirmation">Appointment Confirmation</SelectItem>
                <SelectItem value="Appointment Rescheduled">Appointment Rescheduled</SelectItem>
                <SelectItem value="Appointment Cancelled">Appointment Cancelled</SelectItem>
                <SelectItem value="Test Result Notification">Test Result Notification</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xs border-slate-200 dark:border-slate-800 shrink-0"
              aria-label="Edit Email template"
            >
              <Edit2 className="w-3.5 h-3.5 text-slate-500" />
            </Button>
          </div>
        </div>

        {/* Immediate booking confirmation switch */}
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Send reminder automatically upon new appointment booking
          </Label>
          <Switch
            checked={config.sendReminderOnNewBooking}
            onCheckedChange={(val) => updateConfig("sendReminderOnNewBooking", val)}
            aria-label="Toggle booking confirmation reminder"
          />
        </div>

        {/* Booking Confirmation Channel & Template */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Booking Reminder
          </Label>
          <div className="lg:col-span-7 flex items-center gap-2">
            <Select
              value={config.bookingReminderType}
              onValueChange={(val: any) => updateConfig("bookingReminderType", val)}
            >
              <SelectTrigger className="h-9 w-28 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Email">Email</SelectItem>
                <SelectItem value="SMS">SMS</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={config.bookingReminderTemplate}
              onValueChange={(val) => updateConfig("bookingReminderTemplate", val)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Appointment Confirmation">Appointment Confirmation</SelectItem>
                <SelectItem value="Appointment Reminder">Appointment Reminder</SelectItem>
                <SelectItem value="Welcome Email">Welcome Email</SelectItem>
                <SelectItem value="Appointment Rescheduled">Appointment Rescheduled</SelectItem>
                <SelectItem value="Appointment Cancelled">Appointment Cancelled</SelectItem>
                <SelectItem value="Test Result Notification">Test Result Notification</SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xs border-slate-200 dark:border-slate-800 shrink-0"
              aria-label="Edit booking template"
            >
              <Edit2 className="w-3.5 h-3.5 text-slate-500" />
            </Button>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCancel}
          className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
