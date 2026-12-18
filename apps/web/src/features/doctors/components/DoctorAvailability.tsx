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
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Button,
} from "@elovira/ui";
import type { WeeklySchedule } from "../types/doctor";

export interface DoctorAvailabilityProps {
  schedule?: WeeklySchedule;
}

const DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
] as const;

export const DoctorAvailability: React.FC<DoctorAvailabilityProps> = ({
  schedule = {},
}) => {
  const [activeDay, setActiveDay] = useState<string>("monday");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const getSlotsForDay = (dayKey: string): string[] => {
    const capitalized = dayKey.charAt(0).toUpperCase() + dayKey.slice(1);
    const scheduleRecord = schedule as Record<string, unknown>;
    const raw = scheduleRecord[dayKey] ?? scheduleRecord[capitalized];
    if (!Array.isArray(raw) || raw.length === 0) {
      return [];
    }
    return raw.map((item) => {
      if (typeof item === "string") return item;
      const obj = item as { start?: string; end?: string };
      return `${obj.start ?? ""} - ${obj.end ?? ""}`.trim();
    });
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
              <Button
                key={key}
                type="button"
                variant="ghost"
                onClick={() => {
                  setActiveDay(key);
                  setSelectedSlot(null);
                }}
                className={`flex-1 h-auto py-2.5 px-3 rounded-none text-sm text-center border-b-2 bg-transparent hover:bg-transparent ${
                  isActive
                    ? "border-primary text-primary hover:text-primary font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium"
                }`}
              >
                {label}
              </Button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
          {activeSlots.length === 0 ? (
            <p className="col-span-full text-xs text-slate-500 py-4 text-center">
              No availability slots configured for this day.
            </p>
          ) : (
            activeSlots.map((slot: string, idx: number) => {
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
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
};
