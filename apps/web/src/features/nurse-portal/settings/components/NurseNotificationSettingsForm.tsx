/**
 * @file NurseNotificationSettingsForm.tsx
 * @description Nurse alert channels and notifications settings matching nurses-notification-settings.html.
 *
 * @module features/nurse-portal/settings/components/NurseNotificationSettingsForm
 */

import React, { useState } from "react";
import { UserPlus, Pill, AlertTriangle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface NotificationRow {
  id: string;
  title: string;
  description: string;
  icon: typeof UserPlus;
  email: boolean;
  sms: boolean;
  inApp: boolean;
}

const initialChannels: NotificationRow[] = [
  {
    id: "1",
    title: "Patient Assignment",
    description: "Alert when a new patient or bed is assigned to your shift",
    icon: UserPlus,
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "2",
    title: "Medication Reminders",
    description: "Alert for scheduled medication administration windows & overdue doses",
    icon: Pill,
    email: false,
    sms: true,
    inApp: true,
  },
  {
    id: "3",
    title: "Critical Vitals Alerts",
    description: "High priority alarms when telemetry registers out-of-range patient vitals",
    icon: AlertTriangle,
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "4",
    title: "Shift Schedule Changes",
    description: "Updates to your roster, shift swaps, and rotation announcements",
    icon: Calendar,
    email: true,
    sms: false,
    inApp: true,
  },
];

export const NurseNotificationSettingsForm: React.FC = () => {
  const [channels, setChannels] = useState<NotificationRow[]>(initialChannels);

  const toggleChannel = (id: string, type: "email" | "sms" | "inApp") => {
    setChannels((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [type]: !c[type] } : c))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Notification preferences updated!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-foreground">Notification Channels</h2>
        <p className="text-xs text-muted-foreground">
          Choose which channels receive immediate alerts for clinical and operational events
        </p>
      </div>

      <div className="space-y-3">
        {channels.map((ch) => {
          const IconComponent = ch.icon;
          return (
            <div
              key={ch.id}
              className="p-3.5 rounded-xs border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-foreground flex items-center justify-center flex-shrink-0">
                  <IconComponent className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-foreground mb-0.5">
                    {ch.title}
                  </h4>
                  <p className="text-[11px] text-muted-foreground m-0 max-w-md">
                    {ch.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-foreground">Email</span>
                  <Switch
                    checked={ch.email}
                    onCheckedChange={() => toggleChannel(ch.id, "email")}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-foreground">SMS</span>
                  <Switch
                    checked={ch.sms}
                    onCheckedChange={() => toggleChannel(ch.id, "sms")}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-foreground">In-App</span>
                  <Switch
                    checked={ch.inApp}
                    onCheckedChange={() => toggleChannel(ch.id, "inApp")}
                  />
                </div>
              </div>
            </div>
          );
        })}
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
          Save Channels
        </Button>
      </div>
    </form>
  );
};
