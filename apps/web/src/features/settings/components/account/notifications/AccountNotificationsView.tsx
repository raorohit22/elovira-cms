/**
 * @file AccountNotificationsView.tsx
 * @description Enterprise User Notification Preferences (Category Channels, Frequency, Quiet Hours & Live Gateways)
 * @module features/settings/components/account/notifications/AccountNotificationsView
 */

import React, { useMemo, useState } from 'react';
import { Bell, Check, Moon, ShieldAlert } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Switch,
  toast,
} from '@elovira/ui';
import type {
  NotificationCategory,
  NotificationCategoryPreference,
  NotificationDigestFrequency,
  UpdateNotificationPreferencesRequest,
} from '@elovira/contracts';
import { useServerDraft } from '@/hooks/useServerDraft';
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from '@/lib/hooks/use-notifications-live';

interface LocalPreferenceDraft {
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  timezone: string;
  bypassDndForCritical: boolean;
  defaultFrequency: NotificationDigestFrequency;
  categories: NotificationCategoryPreference[];
}

const TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Dubai',
  'Asia/Singapore',
];

export const AccountNotificationsView: React.FC = () => {
  const { data: prefs, isLoading, isError, refetch } = useNotificationPreferences();
  const updatePrefs = useUpdateNotificationPreferences();
  const [savedBanner, setSavedBanner] = useState(false);

  const serverDraft = useMemo<LocalPreferenceDraft>(
    () => ({
      quietHoursEnabled: prefs?.quietHoursEnabled ?? false,
      quietHoursStart: prefs?.quietHoursStart || '22:00',
      quietHoursEnd: prefs?.quietHoursEnd || '07:00',
      timezone: prefs?.timezone || 'UTC',
      bypassDndForCritical: prefs?.bypassDndForCritical ?? true,
      defaultFrequency: prefs?.defaultFrequency || 'immediate',
      categories: prefs?.categories || [],
    }),
    [prefs],
  );

  const [draft, setDraft, resetDraft] = useServerDraft(serverDraft, serverDraft);

  const channelAvailabilityMap = useMemo(() => {
    const map = new Map<string, { configured: boolean; enabled: boolean; reason?: string }>();
    for (const ch of prefs?.channels || []) {
      map.set(ch.channel, { configured: ch.configured, enabled: ch.enabled, reason: ch.reason });
    }
    return map;
  }, [prefs?.channels]);

  const toggleCategoryChannel = (
    category: NotificationCategory,
    field: 'inAppEnabled' | 'emailEnabled' | 'smsEnabled' | 'whatsappEnabled',
    checked: boolean,
  ) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.category === category ? { ...c, [field]: checked } : c)),
    }));
  };

  const setCategoryFrequency = (
    category: NotificationCategory,
    frequency: NotificationDigestFrequency,
  ) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.category === category ? { ...c, frequency } : c)),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: UpdateNotificationPreferencesRequest = {
      quietHoursEnabled: draft.quietHoursEnabled,
      quietHoursStart: draft.quietHoursStart,
      quietHoursEnd: draft.quietHoursEnd,
      timezone: draft.timezone,
      bypassDndForCritical: draft.bypassDndForCritical,
      defaultFrequency: draft.defaultFrequency,
      categories: draft.categories.map((c) => ({
        category: c.category,
        inAppEnabled: c.inAppEnabled,
        emailEnabled: c.emailEnabled,
        smsEnabled: c.smsEnabled,
        whatsappEnabled: c.whatsappEnabled,
        frequency: c.frequency,
      })),
    };
    try {
      await updatePrefs.mutateAsync(payload);
      setSavedBanner(true);
      toast.success('Notification preferences saved');
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save notification preferences');
    }
  };

  if (isLoading && !prefs) {
    return (
      <div className="space-y-3 py-2">
        {[0, 1, 2, 3].map((idx) => (
          <Skeleton key={idx} className="h-16 w-full rounded-sm" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 text-center space-y-2 border border-border rounded-sm">
        <p className="text-xs text-danger font-medium">Unable to load notification preferences.</p>
        <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const emailReady = channelAvailabilityMap.get('email')?.enabled ?? false;
  const smsReady = channelAvailabilityMap.get('sms')?.enabled ?? false;
  const whatsappReady = channelAvailabilityMap.get('whatsapp')?.enabled ?? false;

  return (
    <form onSubmit={handleSave} className="space-y-[var(--density-section-gap,0.75rem)]">
      {/* Configured Channels Strip */}
      <Card className="border-border shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Available Delivery Channels</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {(prefs?.channels || []).map((ch) => (
            <Badge
              key={ch.channel}
              variant={ch.enabled ? 'success' : 'secondary'}
              className="text-xs gap-1.5 py-1 px-2.5"
              title={ch.reason || ch.provider}
            >
              <span>{ch.label}</span>
              <span className="opacity-80">
                {ch.enabled ? '· Active' : '· Not configured'}
              </span>
            </Badge>
          ))}
        </CardContent>
      </Card>

      {/* Quiet Hours & Critical Protection */}
      <Card className="border-border shadow-xs">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-semibold">Do Not Disturb (Quiet Hours)</CardTitle>
          </div>
          <Switch
            checked={draft.quietHoursEnabled}
            onCheckedChange={(checked) =>
              setDraft((prev) => ({ ...prev, quietHoursEnabled: checked }))
            }
            aria-label="Enable Do Not Disturb Quiet Hours"
          />
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor="quiet-start" className="text-xs">Start Time</Label>
              <Input
                id="quiet-start"
                type="time"
                value={draft.quietHoursStart}
                disabled={!draft.quietHoursEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, quietHoursStart: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="quiet-end" className="text-xs">End Time</Label>
              <Input
                id="quiet-end"
                type="time"
                value={draft.quietHoursEnd}
                disabled={!draft.quietHoursEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, quietHoursEnd: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="quiet-tz" className="text-xs">Timezone</Label>
              <Select
                value={draft.timezone}
                onValueChange={(val) => setDraft((prev) => ({ ...prev, timezone: val }))}
              >
                <SelectTrigger id="quiet-tz">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((tz) => (
                    <SelectItem key={tz} value={tz}>
                      {tz}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Alert>
            <ShieldAlert className="h-4 w-4" />
            <AlertDescription className="text-xs">
              Critical clinical (abnormal vitals, panic lab alerts) and security alerts are always delivered immediately and bypass Quiet Hours and digest delays.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Per-Category Matrix */}
      <div className="space-y-2">
        {draft.categories.map((cat) => (
          <div
            key={cat.category}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-[var(--density-card-p,0.875rem)] border border-border rounded-sm bg-card"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-sm bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Bell className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h6 className="text-sm font-semibold text-foreground">{cat.label}</h6>
                <p className="text-xs text-muted-foreground">{cat.description}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0 self-end lg:self-center">
              <div className="w-[130px]">
                <Select
                  value={cat.frequency}
                  onValueChange={(val) =>
                    setCategoryFrequency(cat.category, val as NotificationDigestFrequency)
                  }
                >
                  <SelectTrigger aria-label={`Delivery cadence for ${cat.label}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Immediate</SelectItem>
                    <SelectItem value="digest_daily">Daily Digest</SelectItem>
                    <SelectItem value="digest_weekly">Weekly Digest</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(
                [
                  { key: 'inAppEnabled', label: 'In-App', enabled: true },
                  { key: 'emailEnabled', label: 'Email', enabled: emailReady },
                  { key: 'smsEnabled', label: 'SMS', enabled: smsReady },
                  { key: 'whatsappEnabled', label: 'WhatsApp', enabled: whatsappReady },
                ] as const
              ).map((ch) => (
                <div key={ch.key} className="text-center space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground block">
                    {ch.label}
                  </span>
                  <Switch
                    checked={Boolean(cat[ch.key])}
                    disabled={!ch.enabled}
                    onCheckedChange={(checked) =>
                      toggleCategoryChannel(cat.category, ch.key, checked)
                    }
                    aria-label={`Toggle ${ch.label} for ${cat.label}`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        {savedBanner ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-success font-medium">
            <Check className="w-4 h-4" /> Preferences saved and synchronized!
          </span>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => resetDraft()}>
            Reset
          </Button>
          <Button type="submit" size="sm" disabled={updatePrefs.isPending}>
            {updatePrefs.isPending ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>
      </div>
    </form>
  );
};
