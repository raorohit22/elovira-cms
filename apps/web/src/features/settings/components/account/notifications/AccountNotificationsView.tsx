/**
 * @file AccountNotificationsView.tsx
 * @description User notification preference matrix loaded from PostgreSQL `account.notifications` & `/iam/me`.
 *
 * @module features/settings/components/account/notifications/AccountNotificationsView
 */

import React, { useMemo, useState } from "react";
import { Bell, CalendarClock, CalendarX, FileText, HeartPulse, CircleDollarSign, AlertOctagon, Check } from "lucide-react";
import { Button, Switch, toast } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import type { AccountNotificationItem } from "../../../types/settings";

const EMPTY_MATRIX: AccountNotificationItem[] = [];
const EMPTY_OVERRIDES: MatrixOverride = {};

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "calendar-time": CalendarClock,
  "calendar-x": CalendarX,
  "file-text": FileText,
  "activity-heartbeat": HeartPulse,
  "file-dollar": CircleDollarSign,
  "alert-octagon": AlertOctagon,
};

type MatrixOverride = Record<string, { email: boolean; sms: boolean; inApp: boolean }>;

export const AccountNotificationsView: React.FC = () => {
  const { data: tenantMatrix, isLoading: loadingCatalog } = useTenantSetting<AccountNotificationItem[]>(
    "account.notifications",
    EMPTY_MATRIX,
  );
  const { value: userOverrides, isLoading: loadingUser, isSaving, save } =
    useProfilePreference<MatrixOverride>("notificationMatrix", EMPTY_OVERRIDES);

  const baseNotifications = useMemo(
    () =>
      (tenantMatrix || []).map((item) => {
        const override = userOverrides[item.id];
        return override ? { ...item, ...override } : item;
      }),
    [tenantMatrix, userOverrides],
  );

  const [notifications, setNotifications, resetNotifications] = useServerDraft(
    baseNotifications,
    baseNotifications,
  );
  const [isSaved, setIsSaved] = useState(false);

  const toggleChannel = (id: string, channel: "email" | "sms" | "inApp", val: boolean) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [channel]: val } : item)),
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const matrix: MatrixOverride = {};
    for (const item of notifications) {
      matrix[item.id] = { email: item.email, sms: item.sms, inApp: item.inApp };
    }
    try {
      await save(matrix);
      setIsSaved(true);
      toast.success("Notification preferences saved");
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save notification preferences");
    }
  };

  const handleCancel = () => {
    resetNotifications();
    setIsSaved(false);
  };

  if ((loadingCatalog || loadingUser) && notifications.length === 0) {
    return <p className="text-xs text-slate-500 py-4">Loading notification preferences...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="space-y-3">
        {notifications.map((item) => {
          const IconComponent = ICON_MAP[item.icon] || Bell;
          return (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xs bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-primary shrink-0">
                  <IconComponent className="w-4 h-4" />
                </div>
                <div>
                  <h6 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{item.title}</h6>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-6 sm:gap-8 self-end sm:self-center">
                {(["email", "sms", "inApp"] as const).map((channel) => (
                  <div key={channel} className="text-center space-y-1">
                    <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 block capitalize">
                      {channel === "inApp" ? "In App" : channel.toUpperCase()}
                    </span>
                    <Switch
                      checked={item[channel]}
                      onCheckedChange={(checked) => toggleChannel(item.id, channel, checked)}
                      aria-label={`Toggle ${channel} notifications for ${item.title}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {notifications.length === 0 && (
          <p className="text-xs text-slate-500 p-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xs text-center">
            No notification categories configured for this tenant.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
        {isSaved ? (
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <Check className="w-4 h-4" /> Notification preferences saved!
          </span>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleCancel} className="rounded-sm">
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={isSaving} className="rounded-sm bg-primary text-white">
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </form>
  );
};
