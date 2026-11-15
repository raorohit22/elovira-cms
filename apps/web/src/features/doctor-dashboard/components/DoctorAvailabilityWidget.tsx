/**
 * @file DoctorAvailabilityWidget.tsx
 * @description Doctor weekly clinic schedule and availability widget wired to live practitioner schedules.
 *
 * Implements:
 * - Clinic location selector dropdown.
 * - Mon-Sun daily operating time slots with visual closed day indicators.
 * - Direct link action to full availability scheduler.
 *
 * @module features/doctor-dashboard/components/DoctorAvailabilityWidget
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DayAvailability } from "../types";
import { useDoctorDashboard, type DoctorDashboardData } from "@/lib/hooks/use-doctor-portal";

const CLINIC_OPTIONS = [
  "Trustcare Clinic",
  "CureWell Medical Hub",
  "NovaCare Medical",
  "Greeny Medical Clinic",
];

const DEFAULT_SCHEDULE: DayAvailability[] = [
  { day: "Mon", timeSlot: "11:00 AM - 12:30 PM" },
  { day: "Tue", timeSlot: "11:00 AM - 12:30 PM" },
  { day: "Wed", timeSlot: "11:00 AM - 12:30 PM" },
  { day: "Thu", timeSlot: "11:00 AM - 12:30 PM" },
  { day: "Fri", timeSlot: "11:00 AM - 12:30 PM" },
  { day: "Sat", timeSlot: "11:00 AM - 12:30 PM" },
  { day: "Sun", timeSlot: "Closed", isClosed: true },
];

interface DoctorAvailabilityWidgetProps {
  availability?: DoctorDashboardData["availability"];
}

export const DoctorAvailabilityWidget: React.FC<DoctorAvailabilityWidgetProps> = ({
  availability: propAvailability,
}) => {
  const [clinic, setClinic] = useState<string>("Trustcare Clinic");
  const { data: dashboardData } = useDoctorDashboard();

  const weeklySchedule: DayAvailability[] =
    propAvailability ?? dashboardData?.availability ?? DEFAULT_SCHEDULE;

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Availability
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1 font-medium bg-transparent text-slate-700 dark:text-slate-200"
            >
              {clinic} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-xs">
            {CLINIC_OPTIONS.map((opt) => (
              <DropdownMenuItem
                key={opt}
                onClick={() => setClinic(opt)}
                className="text-xs cursor-pointer"
              >
                {opt}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Schedule List */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {weeklySchedule.map((item) => (
            <div
              key={item.day}
              className="py-2 flex items-center justify-between text-xs"
            >
              <span className="font-semibold text-slate-900 dark:text-slate-100 w-10">
                {item.day}
              </span>
              {item.isClosed ? (
                <span className="flex items-center gap-1 font-medium text-rose-500">
                  <Clock className="w-3.5 h-3.5" />
                  Closed
                </span>
              ) : (
                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {item.timeSlot}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Footer Link Action */}
        <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            asChild
            variant="outline"
            className="w-full h-8 text-xs font-semibold rounded-xs border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 text-slate-700 dark:text-slate-200 shadow-xs"
          >
            <Link to="/doctors-schedules">
              Edit Availability
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};
