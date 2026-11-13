/**
 * @file PharmacistNotificationSettingsForm.tsx
 * @description Pharmacist multi-channel alert settings matching pharmacist-notification-settings.html.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistNotificationSettingsForm
 */

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  CalendarX,
  Pill,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  email: boolean;
  sms: boolean;
  inApp: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "new_rx",
    title: "New Prescription",
    description: "Alert when a new digital prescription is received from clinic",
    icon: Pill,
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "low_stock",
    title: "Low Stock Alert",
    description: "Alert when a medicine stock falls below reorder level",
    icon: AlertTriangle,
    email: true,
    sms: false,
    inApp: true,
  },
  {
    id: "expiry",
    title: "Expiry Alert",
    description: "Notify when a medicine batch nears designated expiry threshold",
    icon: CalendarX,
    email: true,
    sms: false,
    inApp: true,
  },
  {
    id: "po_update",
    title: "Purchase Order Updates",
    description: "Real-time dispatch and delivery updates from medical suppliers",
    icon: ShoppingCart,
    email: true,
    sms: true,
    inApp: true,
  },
  {
    id: "transfers",
    title: "Stock Transfer Requests",
    description: "Notifications on incoming and outgoing internal store transfers",
    icon: ArrowRightLeft,
    email: false,
    sms: false,
    inApp: true,
  },
];

export const PharmacistNotificationSettingsForm: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const toggleChannel = (id: string, channel: "email" | "sms" | "inApp") => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [channel]: !item[channel] } : item
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Notification preferences saved successfully.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-xs">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800">
          Notifications
        </h2>
      </div>

      <div className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xs p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-850"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500">{item.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-6 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-700">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Email
                  </span>
                  <Switch
                    checked={item.email}
                    onCheckedChange={() => toggleChannel(item.id, "email")}
                  />
                </div>

                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    SMS
                  </span>
                  <Switch
                    checked={item.sms}
                    onCheckedChange={() => toggleChannel(item.id, "sms")}
                  />
                </div>

                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    In App
                  </span>
                  <Switch
                    checked={item.inApp}
                    onCheckedChange={() => toggleChannel(item.id, "inApp")}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-xs h-8 rounded-sm border-slate-200 dark:border-slate-800"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="text-xs h-8 rounded-sm bg-primary text-white hover:bg-primary/90"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
