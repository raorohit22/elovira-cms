/**
 * @file ReceptionistNotificationSettingsForm.tsx
 * @description Receptionist Notification preferences wired cleanly to `/iam/me`.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistNotificationSettingsForm
 */

import React, { useEffect, useState } from "react";
import { Mail, Smartphone, Bell } from "lucide-react";
import { Button, Switch } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

const DEFAULTS = {
  emailNewBooking: true,
  emailCancellation: true,
  emailEmergency: true,
  smsArrival: false,
  smsDoctorDelay: true,
  smsBilling: true,
  inAppQueueAlert: true,
  inAppStaffMsg: true,
};

export const ReceptionistNotificationSettingsForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("receptionistNotifications", DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    setForm({ ...DEFAULTS, ...value });
  }, [value]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Notification preferences saved");
    } catch {
      toast.error("Failed to save notification preferences");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Notification Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Select communication channels for clinic alerts, doctor delays, and schedule changes.</p>
      </div>
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase"><Mail className="h-4 w-4" /><span>Email Notifications</span></div>
        <div className="space-y-3 pl-5 border-l-2 border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between"><span className="text-xs font-medium">New Appointment Bookings</span><Switch checked={Boolean(form.emailNewBooking)} onCheckedChange={(emailNewBooking) => setForm((p) => ({ ...p, emailNewBooking }))} /></div>
          <div className="flex items-center justify-between"><span className="text-xs font-medium">Appointment Cancellations</span><Switch checked={Boolean(form.emailCancellation)} onCheckedChange={(emailCancellation) => setForm((p) => ({ ...p, emailCancellation }))} /></div>
          <div className="flex items-center justify-between"><span className="text-xs font-medium">Emergency Walk-ins</span><Switch checked={Boolean(form.emailEmergency)} onCheckedChange={(emailEmergency) => setForm((p) => ({ ...p, emailEmergency }))} /></div>
        </div>
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase pt-2"><Smartphone className="h-4 w-4" /><span>SMS Notifications</span></div>
        <div className="space-y-3 pl-5 border-l-2 border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between"><span className="text-xs font-medium">Patient Check-in Confirmations</span><Switch checked={Boolean(form.smsArrival)} onCheckedChange={(smsArrival) => setForm((p) => ({ ...p, smsArrival }))} /></div>
          <div className="flex items-center justify-between"><span className="text-xs font-medium">Doctor Delay Notices</span><Switch checked={Boolean(form.smsDoctorDelay)} onCheckedChange={(smsDoctorDelay) => setForm((p) => ({ ...p, smsDoctorDelay }))} /></div>
          <div className="flex items-center justify-between"><span className="text-xs font-medium">Billing Receipts</span><Switch checked={Boolean(form.smsBilling)} onCheckedChange={(smsBilling) => setForm((p) => ({ ...p, smsBilling }))} /></div>
        </div>
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase pt-2"><Bell className="h-4 w-4" /><span>In-App Alerts</span></div>
        <div className="space-y-3 pl-5 border-l-2 border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between"><span className="text-xs font-medium">Live Queue Token Updates</span><Switch checked={Boolean(form.inAppQueueAlert)} onCheckedChange={(inAppQueueAlert) => setForm((p) => ({ ...p, inAppQueueAlert }))} /></div>
          <div className="flex items-center justify-between"><span className="text-xs font-medium">Internal Staff Messages</span><Switch checked={Boolean(form.inAppStaffMsg)} onCheckedChange={(inAppStaffMsg) => setForm((p) => ({ ...p, inAppStaffMsg }))} /></div>
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving} className="h-8 text-xs rounded-xs bg-primary text-white">
          {isSaving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  );
};
