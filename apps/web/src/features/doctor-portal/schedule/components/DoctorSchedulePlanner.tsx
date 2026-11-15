/**
 * @file DoctorSchedulePlanner.tsx
 * @description Doctor schedule planner and availability manager wired to live PostgreSQL practitioner schedules.
 *
 * Implements:
 * - Clinic location selector and slot duration configuration.
 * - Weekly schedule matrix (Monday - Sunday) with availability switches, start/end times, and break periods.
 * - Save changes trigger with instant toast confirmation and database persistence.
 *
 * @module features/doctor-portal/schedule/components/DoctorSchedulePlanner
 */

import React, { useState, useEffect } from "react";
import { Clock, Building2, Save, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  useDoctorSchedule,
  useSaveDoctorSchedule,
  type DoctorScheduleSlot,
} from "@/lib/hooks/use-doctor-portal";

const DEFAULT_DAYS: DoctorScheduleSlot[] = [
  { day: "Monday", enabled: true, startTime: "09:00 AM", endTime: "05:00 PM", breakStart: "01:00 PM", breakEnd: "02:00 PM" },
  { day: "Tuesday", enabled: true, startTime: "09:00 AM", endTime: "05:00 PM", breakStart: "01:00 PM", breakEnd: "02:00 PM" },
  { day: "Wednesday", enabled: true, startTime: "09:00 AM", endTime: "05:00 PM", breakStart: "01:00 PM", breakEnd: "02:00 PM" },
  { day: "Thursday", enabled: true, startTime: "09:00 AM", endTime: "05:00 PM", breakStart: "01:00 PM", breakEnd: "02:00 PM" },
  { day: "Friday", enabled: true, startTime: "09:00 AM", endTime: "05:00 PM", breakStart: "01:00 PM", breakEnd: "02:00 PM" },
  { day: "Saturday", enabled: true, startTime: "10:00 AM", endTime: "02:00 PM", breakStart: "--:--", breakEnd: "--:--" },
  { day: "Sunday", enabled: false, startTime: "--:--", endTime: "--:--", breakStart: "--:--", breakEnd: "--:--" },
];

export const DoctorSchedulePlanner: React.FC = () => {
  const { data: scheduleData, isLoading } = useDoctorSchedule();
  const saveScheduleMutation = useSaveDoctorSchedule();

  const [clinic, setClinic] = useState("Trustcare Clinic");
  const [slotDuration, setSlotDuration] = useState("30");
  const [days, setDays] = useState<DoctorScheduleSlot[]>(DEFAULT_DAYS);

  useEffect(() => {
    if (scheduleData) {
      if (scheduleData.clinic) setClinic(scheduleData.clinic);
      if (scheduleData.slotDuration) setSlotDuration(scheduleData.slotDuration);
      if (Array.isArray(scheduleData.days) && scheduleData.days.length > 0) {
        setDays(scheduleData.days);
      }
    }
  }, [scheduleData]);

  const toggleDay = (dayName: string) => {
    setDays((prev) =>
      prev.map((d) => (d.day === dayName ? { ...d, enabled: !d.enabled } : d))
    );
  };

  const updateTime = (
    dayName: string,
    field: "startTime" | "endTime" | "breakStart" | "breakEnd",
    val: string
  ) => {
    setDays((prev) =>
      prev.map((d) => (d.day === dayName ? { ...d, [field]: val } : d))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveScheduleMutation.mutate(
      {
        clinic,
        slotDuration,
        days,
      },
      {
        onSuccess: () => {
          toast.success("Schedule availability saved successfully");
        },
        onError: () => {
          toast.error("Failed to save schedule");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 max-w-5xl mx-auto">
      {/* Configuration Header Card */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          General Availability Settings
        </h5>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Practicing Clinic
            </label>
            <select
              value={clinic}
              onChange={(e) => setClinic(e.target.value)}
              className="w-full h-8 border border-slate-200 dark:border-slate-800 rounded-xs px-2.5 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="Trustcare Clinic">Trustcare Clinic (Main Branch)</option>
              <option value="CureWell Medical Hub">CureWell Medical Hub</option>
              <option value="NovaCare Medical">NovaCare Medical</option>
              <option value="Greeny Medical Clinic">Greeny Medical Clinic</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Appointment Slot Duration
            </label>
            <select
              value={slotDuration}
              onChange={(e) => setSlotDuration(e.target.value)}
              className="w-full h-8 border border-slate-200 dark:border-slate-800 rounded-xs px-2.5 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="15">15 Minutes</option>
              <option value="30">30 Minutes (Recommended)</option>
              <option value="45">45 Minutes</option>
              <option value="60">60 Minutes (1 Hour)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Days Matrix */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Weekly Operating Schedule
          </h5>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
            {isLoading
              ? "Loading schedule from database..."
              : "Configure working hours and break times for each day of the week."}
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {days.map((slot) => (
            <div
              key={slot.day}
              className={`p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                slot.enabled ? "bg-white dark:bg-slate-900" : "bg-slate-50/60 dark:bg-slate-800/30 opacity-75"
              }`}
            >
              {/* Day & Switch */}
              <div className="flex items-center gap-3 w-40 shrink-0">
                <Switch
                  checked={slot.enabled}
                  onCheckedChange={() => toggleDay(slot.day)}
                />
                <div>
                  <h6 className="font-bold text-slate-900 dark:text-slate-100 mb-0">
                    {slot.day}
                  </h6>
                  <span
                    className={`text-[10px] font-semibold ${
                      slot.enabled ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {slot.enabled ? "Available" : "Day Off"}
                  </span>
                </div>
              </div>

              {/* Time Pickers */}
              {slot.enabled ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1">
                  <div>
                    <span className="block text-[11px] text-slate-500 mb-0.5">
                      Start Time
                    </span>
                    <Input
                      value={slot.startTime}
                      onChange={(e) =>
                        updateTime(slot.day, "startTime", e.target.value)
                      }
                      className="h-7 text-xs rounded-xs"
                    />
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500 mb-0.5">
                      End Time
                    </span>
                    <Input
                      value={slot.endTime}
                      onChange={(e) =>
                        updateTime(slot.day, "endTime", e.target.value)
                      }
                      className="h-7 text-xs rounded-xs"
                    />
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500 mb-0.5">
                      Break Start
                    </span>
                    <Input
                      value={slot.breakStart || "--:--"}
                      onChange={(e) =>
                        updateTime(slot.day, "breakStart", e.target.value)
                      }
                      className="h-7 text-xs rounded-xs"
                    />
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500 mb-0.5">
                      Break End
                    </span>
                    <Input
                      value={slot.breakEnd || "--:--"}
                      onChange={(e) =>
                        updateTime(slot.day, "breakEnd", e.target.value)
                      }
                      className="h-7 text-xs rounded-xs"
                    />
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 italic text-xs py-1">
                  Clinic is closed on this day. No appointments will be scheduled.
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDays(DEFAULT_DAYS)}
            className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" />
            Reset Defaults
          </Button>
          <Button
            type="submit"
            disabled={saveScheduleMutation.isPending}
            size="sm"
            className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
          >
            <Save className="w-3.5 h-3.5 mr-1" />
            {saveScheduleMutation.isPending ? "Saving..." : "Save Schedule Changes"}
          </Button>
        </div>
      </div>
    </form>
  );
};
