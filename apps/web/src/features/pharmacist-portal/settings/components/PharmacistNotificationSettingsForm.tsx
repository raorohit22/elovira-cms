/**
 * @file PharmacistNotificationSettingsForm.tsx
 * @description Pharmacist multi-channel alert settings wired cleanly to `/iam/me`.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistNotificationSettingsForm
 */

import React, { useEffect, useState } from "react";
import { AlertTriangle, ArrowRightLeft, CalendarX, Pill, ShoppingCart } from "lucide-react";
import { Button, Switch } from "@elovira/ui";
import { toast } from "sonner";
import { useProfilePreference } from "@/lib/hooks/use-iam-profile";

interface ChannelFlags { email: boolean; sms: boolean; inApp: boolean }

const DEFS = [
  { id: "new_rx", title: "New Prescription", description: "Alert when a new digital prescription is received from clinic", icon: Pill },
  { id: "low_stock", title: "Low Stock Alert", description: "Alert when a medicine stock falls below reorder level", icon: AlertTriangle },
  { id: "expiry", title: "Expiry Alert", description: "Notify when a medicine batch nears designated expiry threshold", icon: CalendarX },
  { id: "po_update", title: "Purchase Order Updates", description: "Real-time dispatch and delivery updates from medical suppliers", icon: ShoppingCart },
  { id: "transfers", title: "Stock Transfer Requests", description: "Notifications on incoming and outgoing internal store transfers", icon: ArrowRightLeft },
] as const;

const DEFAULTS: Record<string, ChannelFlags> = {
  new_rx: { email: true, sms: true, inApp: true },
  low_stock: { email: true, sms: false, inApp: true },
  expiry: { email: true, sms: false, inApp: true },
  po_update: { email: true, sms: true, inApp: true },
  transfers: { email: false, sms: false, inApp: true },
};

export const PharmacistNotificationSettingsForm: React.FC = () => {
  const { value, save, isSaving } = useProfilePreference("pharmacistNotifications", DEFAULTS);
  const [channels, setChannels] = useState<Record<string, ChannelFlags>>(DEFAULTS);

  useEffect(() => {
    setChannels({ ...DEFAULTS, ...value });
  }, [value]);

  const toggle = (id: string, key: keyof ChannelFlags) => {
    setChannels((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? { email: true, sms: false, inApp: true }), [key]: !prev[id]?.[key] },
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
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
        Notifications
      </h2>
      <div className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        {DEFS.map((item) => {
          const Icon = item.icon;
          const row = channels[item.id] ?? { email: true, sms: false, inApp: true };
          return (
            <div key={item.id} className="border border-slate-200 dark:border-slate-800 rounded-xs p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0"><Icon className="w-5 h-5" /></div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">{item.title}</h3>
                  <p className="text-[11px] text-slate-500">{item.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-6 shrink-0">
                {(["email", "sms", "inApp"] as const).map((ch) => (
                  <div key={ch} className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-medium capitalize">{ch === "inApp" ? "In App" : ch.toUpperCase()}</span>
                    <Switch checked={row[ch]} onCheckedChange={() => toggle(item.id, ch)} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={isSaving} className="text-xs h-8 rounded-sm bg-primary text-white">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};
