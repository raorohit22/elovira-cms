/**
 * @file NurseNotificationSettingsForm.tsx
 * @description Nurse alert channels wired to PostgreSQL `/iam/me`.
 *
 * @module features/nurse-portal/settings/components/NurseNotificationSettingsForm
 */

import React, { useEffect, useState } from "react";
import { UserPlus, Pill, AlertTriangle, Calendar } from "lucide-react";
import { Button, Switch } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

interface ChannelFlags {
  email: boolean;
  sms: boolean;
  inApp: boolean;
}

const CHANNEL_DEFS = [
  { id: "assignment", title: "Patient Assignment", description: "Alert when a new patient or bed is assigned to your shift", icon: UserPlus },
  { id: "medication", title: "Medication Reminders", description: "Alert for scheduled medication administration windows & overdue doses", icon: Pill },
  { id: "critical", title: "Critical Vitals Alerts", description: "High priority alarms when telemetry registers out-of-range patient vitals", icon: AlertTriangle },
  { id: "schedule", title: "Shift Schedule Changes", description: "Updates to your roster, shift swaps, and rotation announcements", icon: Calendar },
] as const;

const DEFAULT_CHANNELS: Record<string, ChannelFlags> = {
  assignment: { email: true, sms: true, inApp: true },
  medication: { email: false, sms: true, inApp: true },
  critical: { email: true, sms: true, inApp: true },
  schedule: { email: true, sms: false, inApp: true },
};

export const NurseNotificationSettingsForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("nurseNotifications", DEFAULT_CHANNELS);
  const [channels, setChannels] = useState<Record<string, ChannelFlags>>(DEFAULT_CHANNELS);

  useEffect(() => {
    setChannels({ ...DEFAULT_CHANNELS, ...value });
  }, [value]);

  const toggleChannel = (id: string, type: keyof ChannelFlags) => {
    setChannels((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? { email: true, sms: false, inApp: true }), [type]: !prev[id]?.[type] },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(channels);
      toast.success("Notification preferences saved");
    } catch {
      toast.error("Failed to save notification preferences");
    }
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
        {CHANNEL_DEFS.map((ch) => {
          const IconComponent = ch.icon;
          const row = channels[ch.id] ?? { email: true, sms: false, inApp: true };
          return (
            <div key={ch.id} className="p-3.5 rounded-xs border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-foreground flex items-center justify-center flex-shrink-0">
                  <IconComponent className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-foreground mb-0.5">{ch.title}</h4>
                  <p className="text-[11px] text-muted-foreground m-0 max-w-md">{ch.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                {(["email", "sms", "inApp"] as const).map((field) => (
                  <div key={field} className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-foreground capitalize">
                      {field === "inApp" ? "In-App" : field.toUpperCase()}
                    </span>
                    <Switch checked={row[field]} onCheckedChange={() => toggleChannel(ch.id, field)} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95">
          {isSaving ? "Saving..." : "Save Channels"}
        </Button>
      </div>
    </form>
  );
};
