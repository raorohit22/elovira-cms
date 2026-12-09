/**
 * @file PatientNotificationSettingsForm.tsx
 * @description Patient notification preferences form matching patient-notifications-settings.html.
 *
 * @module features/patient-portal/settings/components/PatientNotificationSettingsForm
 */

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button, Switch } from "@elovira/ui";
import { toast } from "sonner";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";

interface NotificationOption {
  id: string;
  title: string;
  description: string;
  defaultChecked: boolean;
}

const NOTIFICATION_OPTIONS: NotificationOption[] = [
  {
    id: "notif-apt",
    title: "Appointment Reminders",
    description: "Receive SMS and email reminders 24 hours prior to scheduled visits.",
    defaultChecked: true,
  },
  {
    id: "notif-lab",
    title: "Lab & Diagnostic Results Ready",
    description: "Get notified immediately when test results or physician notes are uploaded.",
    defaultChecked: true,
  },
  {
    id: "notif-rx",
    title: "Prescription Refill Alerts",
    description: "Alerts when recurring medications are running low and ready for refill.",
    defaultChecked: true,
  },
  {
    id: "notif-msg",
    title: "Physician & Care Team Messages",
    description: "Instant notification for replies to consultation queries.",
    defaultChecked: true,
  },
  {
    id: "notif-ai",
    title: "AI Health Assistant Suggestions",
    description: "Personalized lifestyle, vitals, and wellness recommendations.",
    defaultChecked: false,
  },
  {
    id: "notif-bill",
    title: "Billing & Payment Receipts",
    description: "Digital invoices and payment confirmation summaries.",
    defaultChecked: true,
  },
];

export const PatientNotificationSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const [preferences, setPreferences] = useState<Record<string, boolean>>(
    NOTIFICATION_OPTIONS.reduce(
      (acc, opt) => ({ ...acc, [opt.id]: opt.defaultChecked }),
      {}
    )
  );

  useEffect(() => {
    const saved = me?.profile?.patientNotifications as Record<string, boolean> | undefined;
    if (saved) {
      setPreferences((prev) => ({ ...prev, ...saved }));
    }
  }, [me]);

  const toggle = (id: string) => {
    setPreferences((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({ metadata: { patientNotifications: preferences } });
      toast.success("Notification preferences saved");
    } catch {
      toast.error("Failed to save notification preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
          Notification Preferences
        </h5>
        <p className="text-xs text-slate-500">
          Control how and when you receive clinical alerts, reminders, and updates.
        </p>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {NOTIFICATION_OPTIONS.map((opt) => (
          <div
            key={opt.id}
            className="py-3.5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                {opt.title}
              </p>
              <p className="text-[11px] text-slate-500 mb-0">
                {opt.description}
              </p>
            </div>
            <Switch
              checked={preferences[opt.id]}
              onCheckedChange={() => toggle(opt.id)}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-start pt-3 border-t border-slate-200 dark:border-slate-800">
        <Button
          type="submit"
          disabled={updateProfile.isPending}
          className="h-8 text-xs font-semibold rounded-xs bg-primary text-white"
        >
          <Save className="w-3.5 h-3.5 mr-1" />{" "}
          {updateProfile.isPending ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  );
};
