/**
 * @file ReceptionistNotificationSettingsForm.tsx
 * @description Notification preferences form matching receptionist-notification-settings.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistNotificationSettingsForm
 */

import React, { useState } from "react";
import { Bell, Mail, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export const ReceptionistNotificationSettingsForm: React.FC = () => {
  const [emailNewBooking, setEmailNewBooking] = useState(true);
  const [emailCancellation, setEmailCancellation] = useState(true);
  const [emailEmergency, setEmailEmergency] = useState(true);

  const [smsArrival, setSmsArrival] = useState(false);
  const [smsDoctorDelay, setSmsDoctorDelay] = useState(true);
  const [smsBilling, setSmsBilling] = useState(true);

  const [inAppQueueAlert, setInAppQueueAlert] = useState(true);
  const [inAppStaffMsg, setInAppStaffMsg] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Notification preferences saved successfully!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-foreground">Notification Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Select communication channels for clinic alerts, doctor delays, and schedule changes.
        </p>
      </div>

      {/* Email Notifications */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
          <Mail className="h-4 w-4" />
          <span>Email Notifications</span>
        </div>

        <div className="space-y-3.5 pl-6 border-l-2 border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">New Appointment Bookings</p>
              <p className="text-[11px] text-muted-foreground">
                Receive email summary when a patient reserves a slot online
              </p>
            </div>
            <Switch checked={emailNewBooking} onCheckedChange={setEmailNewBooking} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Appointment Cancellations</p>
              <p className="text-[11px] text-muted-foreground">
                Instant notification when a scheduled slot is cancelled
              </p>
            </div>
            <Switch checked={emailCancellation} onCheckedChange={setEmailCancellation} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Emergency Walk-ins</p>
              <p className="text-[11px] text-muted-foreground">
                Alerts dispatched when triage flags an emergency patient
              </p>
            </div>
            <Switch checked={emailEmergency} onCheckedChange={setEmailEmergency} />
          </div>
        </div>
      </div>

      {/* SMS Notifications */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
          <Smartphone className="h-4 w-4" />
          <span>SMS Alerts</span>
        </div>

        <div className="space-y-3.5 pl-6 border-l-2 border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Patient Arrival Alerts</p>
              <p className="text-[11px] text-muted-foreground">
                SMS alert to front-desk phone when VIP patient arrives
              </p>
            </div>
            <Switch checked={smsArrival} onCheckedChange={setSmsArrival} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Doctor Delay Notices</p>
              <p className="text-[11px] text-muted-foreground">
                Instant SMS when consulting physician reports a shift delay
              </p>
            </div>
            <Switch checked={smsDoctorDelay} onCheckedChange={setSmsDoctorDelay} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Billing Receipts</p>
              <p className="text-[11px] text-muted-foreground">
                Dispatches payment collection SMS receipt automatically
              </p>
            </div>
            <Switch checked={smsBilling} onCheckedChange={setSmsBilling} />
          </div>
        </div>
      </div>

      {/* In-App Notifications */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
          <Bell className="h-4 w-4" />
          <span>In-App System Alerts</span>
        </div>

        <div className="space-y-3.5 pl-6 border-l-2 border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Live Queue Milestones</p>
              <p className="text-[11px] text-muted-foreground">
                Desktop banner when waiting room queue exceeds 15 patients
              </p>
            </div>
            <Switch checked={inAppQueueAlert} onCheckedChange={setInAppQueueAlert} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Direct Staff Messages</p>
              <p className="text-[11px] text-muted-foreground">
                Pop-up badge and sound when receiving chat from doctors or nurses
              </p>
            </div>
            <Switch checked={inAppStaffMsg} onCheckedChange={setInAppStaffMsg} />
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
          onClick={() => toast.info("Settings restored")}
        >
          Reset
        </Button>
        <Button
          type="submit"
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
        >
          Save Notification Settings
        </Button>
      </div>
    </form>
  );
};
