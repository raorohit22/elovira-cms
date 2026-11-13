/**
 * Doctor Weekly Availability Slots Component
 *
 * Implements day-tab schedule selectors matching preclinic `doctor-details.html`:
 * - Uses shadcn/ui Card, CardHeader, CardTitle, CardContent, and Badge components.
 * - Clean tab navigation without background colors on day tabs.
 * - Active day highlighted with bottom primary border and font-semibold.
 * - All 8 time slots per day exactly matching preclinic original template.
 *
 * @module features/doctors/components/DoctorAvailability
 */

import React, { useState } from "react";
import { Clock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { WeeklySchedule } from "../types/doctor";

export interface DoctorAvailabilityProps {
  schedule?: WeeklySchedule;
}

/** Original 8 time slots per day from preclinic doctor-details.html */
const ORIGINAL_SLOTS: string[] = [
  "11:30 AM - 12:30 PM",
  "12:30 PM - 01:30 PM",
  "02:30 PM - 03:30 PM",
  "04:30 PM - 05:30 PM",
  "06:00 PM - 07:30 PM",
  "07:00 PM - 08:30 PM",
  "09:00 PM - 11:00 PM",
  "11:00 PM - 11:30 PM",
];

const DEFAULT_SCHEDULE: WeeklySchedule = {
  monday: ORIGINAL_SLOTS,
  tuesday: ORIGINAL_SLOTS,
  wednesday: ORIGINAL_SLOTS,
  thursday: ORIGINAL_SLOTS,
  friday: ORIGINAL_SLOTS,
};

const DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
] as const;

/**
 * DoctorAvailability Component
 *
 * Clean tabbed time-slot picker with no background color on tabs,
 * exact 8 slots per day, and smooth slot selection.
 */
export const DoctorAvailability: React.FC<DoctorAvailabilityProps> = ({
  schedule = DEFAULT_SCHEDULE,
}) => {
  const [activeDay, setActiveDay] = useState<string>("monday");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  // Helper to extract slots for the active day
  const getSlotsForDay = (dayKey: string): string[] => {
    const raw =
      (schedule as any)?.[dayKey] ||
      (schedule as any)?.[dayKey.charAt(0).toUpperCase() + dayKey.slice(1)] ||
      DEFAULT_SCHEDULE[dayKey] ||
      [];

    if (!Array.isArray(raw) || raw.length === 0) {
      return ORIGINAL_SLOTS;
    }

    const formatted = raw.map((item: any) =>
      typeof item === "string" ? item : `${item.start} - ${item.end}`
    );

    // If less than 8 slots in custom record, merge with ORIGINAL_SLOTS so all 8 are available
    if (formatted.length < 8) {
      const set = new Set(formatted);
      ORIGINAL_SLOTS.forEach((slot) => set.add(slot));
      return Array.from(set);
    }

    return formatted;
  };

  const activeSlots = getSlotsForDay(activeDay);

  return (
    <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
      <CardHeader className="p-4 sm:p-5 pb-0 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100 m-0 flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          Availability
        </CardTitle>
        {selectedSlot && (
          <Badge
            variant="outline"
            className="rounded-sm text-xs text-primary font-medium bg-primary/10 border-primary/20"
          >
            Selected: {selectedSlot}
          </Badge>
        )}
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-3">
        {/* Clean Day Tabs Navigation (No background color, clean border-b) */}
        <div className="flex items-center border-b border-slate-200 dark:border-slate-800 mb-4 w-full">
          {DAYS.map(({ key, label }) => {
            const isActive = activeDay === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveDay(key);
                  setSelectedSlot(null);
                }}
                className={`flex-1 py-2.5 px-3 text-sm text-center transition-colors cursor-pointer border-b-2 bg-transparent outline-none focus:outline-none ${
                  isActive
                    ? "border-primary text-primary font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* All 8 Slots Grid (Same as original theme) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
          {activeSlots.map((slot: string, idx: number) => {
            const isSelected = selectedSlot === slot;
            return (
              <Button
                key={`${slot}-${idx}`}
                type="button"
                variant={isSelected ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSlot(isSelected ? null : slot)}
                className={`h-9 py-2 px-3 text-xs rounded-sm text-center font-medium transition-all cursor-pointer ${
                  isSelected
                    ? "bg-primary text-white border-primary shadow-xs hover:bg-primary-hover"
                    : "bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {slot}
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
