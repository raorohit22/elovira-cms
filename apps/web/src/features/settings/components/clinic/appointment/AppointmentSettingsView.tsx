/**
 * @file AppointmentSettingsView.tsx
 * @description Clinic appointment notification and reminder configuration persisted via `/settings/clinic.appointment_settings`.
 *
 * @module features/settings/components/clinic/appointment/AppointmentSettingsView
 */

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  Label,
  Switch,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import { EMPTY_APPOINTMENT_SETTINGS } from "../../../constants/settings-defaults";
import type { AppointmentReminderItem, AppointmentSettingsConfig } from "../../../types/settings";

const TEMPLATE_OPTIONS = [
  "Appointment Confirmation",
  "Appointment Reminder",
  "Appointment Rescheduled",
  "Appointment Cancelled",
  "Test Result Notification",
  "Follow-Up Reminder",
];

export const AppointmentSettingsView: React.FC = () => {
  const { data: savedConfig, isLoading, isSaving, save } = useTenantSetting<AppointmentSettingsConfig>(
    "clinic.appointment_settings",
    EMPTY_APPOINTMENT_SETTINGS,
  );
  const [config, setConfig] = useState<AppointmentSettingsConfig>(EMPTY_APPOINTMENT_SETTINGS);

  useEffect(() => {
    if (savedConfig) {
      setConfig({
        ...EMPTY_APPOINTMENT_SETTINGS,
        ...savedConfig,
        automaticReminders: Array.isArray(savedConfig.automaticReminders)
          ? savedConfig.automaticReminders
          : [],
      });
    }
  }, [savedConfig]);

  const updateConfig = <K extends keyof AppointmentSettingsConfig>(
    field: K,
    value: AppointmentSettingsConfig[K],
  ) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddReminder = () => {
    const newReminder: AppointmentReminderItem = {
      id: `ar-${Date.now()}`,
      type: "Email",
      template: "Appointment Reminder",
      daysBefore: "01",
    };
    setConfig((prev) => ({ ...prev, automaticReminders: [...prev.automaticReminders, newReminder] }));
  };

  const handleRemoveReminder = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      automaticReminders: prev.automaticReminders.filter((r) => r.id !== id),
    }));
  };

  const handleUpdateReminder = <K extends keyof AppointmentReminderItem>(
    id: string,
    field: K,
    value: AppointmentReminderItem[K],
  ) => {
    setConfig((prev) => ({
      ...prev,
      automaticReminders: prev.automaticReminders.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    }));
  };

  const handleCancel = () => {
    setConfig({
      ...EMPTY_APPOINTMENT_SETTINGS,
      ...savedConfig,
      automaticReminders: Array.isArray(savedConfig.automaticReminders) ? savedConfig.automaticReminders : [],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(config);
      toast.success("Appointment settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save appointment settings");
    }
  };

  if (isLoading && !config.smsReminderTemplate && config.automaticReminders.length === 0) {
    return <p className="text-xs text-slate-500 py-4">Loading appointment policies...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between gap-4">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Automatically notify patients about upcoming appointments.
          </Label>
          <Switch checked={config.autoNotifyUpcoming} onCheckedChange={(val) => updateConfig("autoNotifyUpcoming", val)} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Reminders for weekend appointments go out on Friday.
          </Label>
          <Switch checked={config.weekendRemindersOnFriday} onCheckedChange={(val) => updateConfig("weekendRemindersOnFriday", val)} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Appointments auto-cancel if patients reply &apos;No&apos; or &apos;Cancel&apos; to reminders.
          </Label>
          <Switch checked={config.autoCancelOnNoOrCancel} onCheckedChange={(val) => updateConfig("autoCancelOnNoOrCancel", val)} />
        </div>
      </div>

      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">Automatic Reminders</h6>
          <Button type="button" size="sm" variant="outline" onClick={handleAddReminder} className="text-xs h-7 px-2.5 rounded-sm gap-1">
            <Plus className="w-3.5 h-3.5" /> Add Reminder
          </Button>
        </div>

        <div className="space-y-3">
          {config.automaticReminders.map((reminder, index) => (
            <div key={reminder.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-2.5 rounded-xs bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 w-20 shrink-0">Reminder {index + 1}</span>
              <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto">
                <Select value={reminder.type} onValueChange={(val) => handleUpdateReminder(reminder.id, "type", val as "Email" | "SMS")}>
                  <SelectTrigger className="h-8 w-24 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xs">
                    <SelectItem value="Email">Email</SelectItem>
                    <SelectItem value="SMS">SMS</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={reminder.template} onValueChange={(val) => handleUpdateReminder(reminder.id, "template", val)}>
                  <SelectTrigger className="h-8 min-w-[170px] text-xs rounded-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xs">
                    {TEMPLATE_OPTIONS.map((tpl) => <SelectItem key={tpl} value={tpl}>{tpl}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={reminder.daysBefore} onValueChange={(val) => handleUpdateReminder(reminder.id, "daysBefore", val)}>
                  <SelectTrigger className="h-8 w-16 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xs">
                    {["01", "02", "03", "05", "10"].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
                <span className="text-xs text-slate-500 whitespace-nowrap">Days Before</span>
                <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveReminder(reminder.id)} className="h-7 w-7 rounded-xs border border-slate-200 hover:text-rose-600 ml-auto" aria-label="Delete reminder">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">Manual &amp; Booking Reminders</h6>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-5 text-xs font-semibold text-slate-700 dark:text-slate-300">SMS Reminder Template</Label>
          <div className="lg:col-span-7">
            <Select value={config.smsReminderTemplate} onValueChange={(val) => updateConfig("smsReminderTemplate", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue placeholder="Select template" /></SelectTrigger>
              <SelectContent className="rounded-xs">
                {TEMPLATE_OPTIONS.map((tpl) => <SelectItem key={tpl} value={tpl}>{tpl}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-5 text-xs font-semibold text-slate-700 dark:text-slate-300">Email Reminder Template</Label>
          <div className="lg:col-span-7">
            <Select value={config.emailReminderTemplate} onValueChange={(val) => updateConfig("emailReminderTemplate", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue placeholder="Select template" /></SelectTrigger>
              <SelectContent className="rounded-xs">
                {TEMPLATE_OPTIONS.map((tpl) => <SelectItem key={tpl} value={tpl}>{tpl}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Send reminder automatically upon new appointment booking
          </Label>
          <Switch checked={config.sendReminderOnNewBooking} onCheckedChange={(val) => updateConfig("sendReminderOnNewBooking", val)} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-2">
          <Label className="lg:col-span-5 text-xs font-semibold text-slate-700 dark:text-slate-300">Booking Reminder</Label>
          <div className="lg:col-span-7 flex items-center gap-2">
            <Select value={config.bookingReminderType} onValueChange={(val) => updateConfig("bookingReminderType", val as "Email" | "SMS")}>
              <SelectTrigger className="h-9 w-28 text-xs rounded-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Email">Email</SelectItem>
                <SelectItem value="SMS">SMS</SelectItem>
              </SelectContent>
            </Select>
            <Select value={config.bookingReminderTemplate} onValueChange={(val) => updateConfig("bookingReminderTemplate", val)}>
              <SelectTrigger className="h-9 text-xs rounded-xs flex-1"><SelectValue placeholder="Select template" /></SelectTrigger>
              <SelectContent className="rounded-xs">
                {TEMPLATE_OPTIONS.map((tpl) => <SelectItem key={tpl} value={tpl}>{tpl}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={handleCancel} className="text-xs h-8 px-4 rounded-sm">Cancel</Button>
        <Button type="submit" size="sm" disabled={isSaving} className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
