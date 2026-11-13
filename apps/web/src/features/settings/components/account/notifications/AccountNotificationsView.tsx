/**
 * @file AccountNotificationsView.tsx
 * @description Account notifications preferences manager matching notifications-settings.html.
 *
 * Supports:
 * - Multi-channel alerts (Email, SMS, In-App notifications)
 * - Granular toggles per notification type (Appointments, Cancellations, Lab Reports, Reminders, Billing, System)
 * - Responsive layout with accessible switches and enterprise feedback states
 *
 * @module features/settings/components/account/notifications/AccountNotificationsView
 */

import React, { useState } from "react";
import {
  Calendar,
  CalendarX,
  FileText,
  Activity,
  Receipt,
  AlertOctagon,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { INITIAL_ACCOUNT_NOTIFICATIONS } from "../../../data/mock-settings-data";
import type { AccountNotificationItem } from "../../../types/settings";

export const AccountNotificationsView: React.FC = () => {
  const [notifications, setNotifications] = useState<AccountNotificationItem[]>(
    INITIAL_ACCOUNT_NOTIFICATIONS
  );
  const [isSaved, setIsSaved] = useState(false);

  /** Updates channel toggle for a specific notification item */
  const toggleChannel = (
    id: string,
    channel: "email" | "sms" | "inApp",
    checked: boolean
  ) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [channel]: checked } : item
      )
    );
    setIsSaved(false);
  };

  /** Resets notification preferences to default */
  const handleCancel = () => {
    setNotifications(INITIAL_ACCOUNT_NOTIFICATIONS);
    setIsSaved(false);
  };

  /** Persists notification preferences */
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  /** Helper to render semantic Lucide icons matching original template */
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case "calendar-time":
        return <Calendar className="w-5 h-5 text-slate-700 dark:text-slate-300" />;
      case "calendar-x":
        return <CalendarX className="w-5 h-5 text-slate-700 dark:text-slate-300" />;
      case "file-text":
        return <FileText className="w-5 h-5 text-slate-700 dark:text-slate-300" />;
      case "activity-heartbeat":
        return <Activity className="w-5 h-5 text-slate-700 dark:text-slate-300" />;
      case "file-dollar":
        return <Receipt className="w-5 h-5 text-slate-700 dark:text-slate-300" />;
      case "alert-octagon":
      default:
        return <AlertOctagon className="w-5 h-5 text-slate-700 dark:text-slate-300" />;
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="space-y-3">
        {notifications.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 transition-colors"
          >
            {/* Notification Info */}
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 flex items-center justify-center shrink-0">
                {renderIcon(item.icon)}
              </span>
              <div>
                <h5 className="text-xs font-semibold text-slate-800 dark:text-slate-100 mb-0.5">
                  {item.title}
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            </div>

            {/* Notification Channels (Email, SMS, In App) */}
            <div className="flex items-center gap-6 sm:gap-8 self-end sm:self-center">
              {/* Email */}
              <div className="text-center space-y-1">
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 block">
                  Email
                </span>
                <Switch
                  checked={item.email}
                  onCheckedChange={(checked) => toggleChannel(item.id, "email", checked)}
                  aria-label={`Toggle email notifications for ${item.title}`}
                />
              </div>

              {/* SMS */}
              <div className="text-center space-y-1">
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 block">
                  SMS
                </span>
                <Switch
                  checked={item.sms}
                  onCheckedChange={(checked) => toggleChannel(item.id, "sms", checked)}
                  aria-label={`Toggle SMS notifications for ${item.title}`}
                />
              </div>

              {/* In App */}
              <div className="text-center space-y-1">
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 block">
                  In App
                </span>
                <Switch
                  checked={item.inApp}
                  onCheckedChange={(checked) => toggleChannel(item.id, "inApp", checked)}
                  aria-label={`Toggle in-app notifications for ${item.title}`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Form Action Controls */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
        {isSaved ? (
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <Check className="w-4 h-4" /> Notification preferences saved!
          </span>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
            className="rounded-sm"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="rounded-sm bg-primary text-white">
            Save Changes
          </Button>
        </div>
      </div>
    </form>
  );
};
