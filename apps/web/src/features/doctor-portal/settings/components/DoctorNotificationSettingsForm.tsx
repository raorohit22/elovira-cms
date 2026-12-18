/**
 * @file DoctorNotificationSettingsForm.tsx
 * @description Doctor notification preferences form matching doctors-notification-settings.html.
 *
 * @module features/doctor-portal/settings/components/DoctorNotificationSettingsForm
 */

import React, { useMemo } from "react";
import { Save } from "lucide-react";
import { Button, Switch, toast } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";

const DEFAULT_PREFS = {
  emailBooking: true,
  emailCancel: true,
  emailReviews: true,
  smsUrgent: true,
  pushTelehealth: true,
};

export const DoctorNotificationSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const basePrefs = useMemo(() => {
    const prefs = (me?.profile?.doctorNotifications || {}) as Partial<typeof DEFAULT_PREFS>;
    return {
      emailBooking: typeof prefs.emailBooking === "boolean" ? prefs.emailBooking : DEFAULT_PREFS.emailBooking,
      emailCancel: typeof prefs.emailCancel === "boolean" ? prefs.emailCancel : DEFAULT_PREFS.emailCancel,
      emailReviews: typeof prefs.emailReviews === "boolean" ? prefs.emailReviews : DEFAULT_PREFS.emailReviews,
      smsUrgent: typeof prefs.smsUrgent === "boolean" ? prefs.smsUrgent : DEFAULT_PREFS.smsUrgent,
      pushTelehealth: typeof prefs.pushTelehealth === "boolean" ? prefs.pushTelehealth : DEFAULT_PREFS.pushTelehealth,
    };
  }, [me]);

  const [prefs, setPrefs] = useServerDraft(basePrefs, me);
  const { emailBooking, emailCancel, emailReviews, smsUrgent, pushTelehealth } = prefs;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        metadata: {
          doctorNotifications: prefs,
        },
      });
      toast.success("Notification preferences saved");
    } catch {
      toast.error("Failed to save notification preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-xs">
      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
          Email Notifications
        </h5>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xs bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                New Appointment Bookings
              </p>
              <p className="text-[11px] text-slate-500 mb-0">
                Receive an immediate email notification when a patient schedules an appointment.
              </p>
            </div>
            <Switch checked={emailBooking} onCheckedChange={(v) => setPrefs((p) => ({ ...p, emailBooking: v }))} />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xs bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                Cancellations & Reschedules
              </p>
              <p className="text-[11px] text-slate-500 mb-0">
                Receive notifications when an appointment is cancelled or rescheduled.
              </p>
            </div>
            <Switch checked={emailCancel} onCheckedChange={(v) => setPrefs((p) => ({ ...p, emailCancel: v }))} />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xs bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                Patient Reviews
              </p>
              <p className="text-[11px] text-slate-500 mb-0">
                Receive email alerts when a patient leaves a star rating and feedback.
              </p>
            </div>
            <Switch checked={emailReviews} onCheckedChange={(v) => setPrefs((p) => ({ ...p, emailReviews: v }))} />
          </div>
        </div>
      </div>

      <div>
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
          SMS & Push Alerts
        </h5>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xs bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                Urgent Telehealth Room Ready
              </p>
              <p className="text-[11px] text-slate-500 mb-0">
                Instant SMS and push ping when an online patient enters the consultation room.
              </p>
            </div>
            <Switch checked={pushTelehealth} onCheckedChange={(v) => setPrefs((p) => ({ ...p, pushTelehealth: v }))} />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xs bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                Critical Patient Updates
              </p>
              <p className="text-[11px] text-slate-500 mb-0">
                Emergency clinical messages from clinic triage and nursing staff.
              </p>
            </div>
            <Switch checked={smsUrgent} onCheckedChange={(v) => setPrefs((p) => ({ ...p, smsUrgent: v }))} />
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={updateProfile.isPending}
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
        >
          <Save className="w-3.5 h-3.5 mr-1" />{" "}
          {updateProfile.isPending ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  );
};
