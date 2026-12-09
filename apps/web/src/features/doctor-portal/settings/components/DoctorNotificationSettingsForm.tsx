/**
 * @file DoctorNotificationSettingsForm.tsx
 * @description Doctor notification preferences form matching doctors-notification-settings.html.
 *
 * @module features/doctor-portal/settings/components/DoctorNotificationSettingsForm
 */

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button, Switch } from "@elovira/ui";
import { toast } from "sonner";
import { useMyProfile, useUpdateMyProfile } from "@/lib/hooks/use-iam-profile";

export const DoctorNotificationSettingsForm: React.FC = () => {
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const [emailBooking, setEmailBooking] = useState(true);
  const [emailCancel, setEmailCancel] = useState(true);
  const [emailReviews, setEmailReviews] = useState(true);
  const [smsUrgent, setSmsUrgent] = useState(true);
  const [pushTelehealth, setPushTelehealth] = useState(true);

  useEffect(() => {
    const prefs = (me?.profile?.doctorNotifications || {}) as Record<string, boolean>;
    if (typeof prefs.emailBooking === "boolean") setEmailBooking(prefs.emailBooking);
    if (typeof prefs.emailCancel === "boolean") setEmailCancel(prefs.emailCancel);
    if (typeof prefs.emailReviews === "boolean") setEmailReviews(prefs.emailReviews);
    if (typeof prefs.smsUrgent === "boolean") setSmsUrgent(prefs.smsUrgent);
    if (typeof prefs.pushTelehealth === "boolean") setPushTelehealth(prefs.pushTelehealth);
  }, [me]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        metadata: {
          doctorNotifications: {
            emailBooking,
            emailCancel,
            emailReviews,
            smsUrgent,
            pushTelehealth,
          },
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
            <Switch checked={emailBooking} onCheckedChange={setEmailBooking} />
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
            <Switch checked={emailCancel} onCheckedChange={setEmailCancel} />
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
            <Switch checked={emailReviews} onCheckedChange={setEmailReviews} />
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
            <Switch checked={pushTelehealth} onCheckedChange={setPushTelehealth} />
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
            <Switch checked={smsUrgent} onCheckedChange={setSmsUrgent} />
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
