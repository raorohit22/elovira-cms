/**
 * Doctor Schedule Details & Timing Configuration Modal
 *
 * Implements schedule editor dialog matching preclinic `doctor-schedule.html`:
 * - Uses shadcn/ui Modal, DatePicker, TimePicker, Select, Input, Label, and Button components.
 * - From & To Date selectors powered by DatePicker.
 * - Daily shift session From & To hours configured via TimePicker.
 * - Recurrence cycle select (Weekly, Bi-weekly, Monthly).
 * - Interactive circular day pills (M, T, W, T, F, S, S).
 * - Clean styling adhering to `rounded-sm` and `shadow-xs`.
 *
 * @module features/doctors/components/ScheduleDetailsModal
 */

import React, { useState, useEffect } from "react";
import { Clock, Calendar, Save, X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { TimePicker } from "@/components/ui/time-picker";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Doctor } from "../types/doctor";

export interface ScheduleDetailsModalProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  doctor?: Doctor | null;
  onSave?: (updatedSchedule: {
    doctorId: string;
    location: string;
    fromDate?: Date;
    toDate?: Date;
    fromTime: string;
    toTime: string;
    recurrence: string;
    days: boolean[];
  }) => void;
}

const WEEK_DAYS = [
  { char: "M", name: "Monday" },
  { char: "T", name: "Tuesday" },
  { char: "W", name: "Wednesday" },
  { char: "T", name: "Thursday" },
  { char: "F", name: "Friday" },
  { char: "S", name: "Saturday" },
  { char: "S", name: "Sunday" },
];

export const ScheduleDetailsModal: React.FC<ScheduleDetailsModalProps> = ({
  isOpen,
  onClose,
  doctor,
  onSave,
}) => {
  const [fromDate, setFromDate] = useState<Date | undefined>(() => new Date());
  const [toDate, setToDate] = useState<Date | undefined>(
    () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  );
  const [fromTime, setFromTime] = useState("09:00");
  const [toTime, setToTime] = useState("17:00");
  const [recurrence, setRecurrence] = useState("1 Week");
  const [session, setSession] = useState("Morning");
  const [location, setLocation] = useState("Downtown Medical Clinic");
  const [activeDays, setActiveDays] = useState<boolean[]>([
    true,
    true,
    true,
    true,
    true,
    false,
    false,
  ]);

  useEffect(() => {
    if (doctor) {
      setLocation(doctor.clinic || "Downtown Medical Clinic");
    }
  }, [doctor]);

  const toggleDay = (index: number) => {
    setActiveDays((prev) => {
      const copy = [...prev];
      copy[index] = !copy[index];
      return copy;
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSave && doctor) {
      onSave({
        doctorId: doctor.id,
        location,
        fromDate,
        toDate,
        fromTime,
        toTime,
        recurrence,
        days: activeDays,
      });
    }
    onClose(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Details"
      className="sm:max-w-2xl"
    >
      <form onSubmit={handleFormSubmit} className="space-y-4">
        {/* Doctor Summary Banner */}
        {doctor && (
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-sm border border-slate-200 dark:border-slate-700">
            <Avatar className="w-12 h-12 rounded-sm border border-slate-200 dark:border-slate-700 shrink-0">
              <AvatarImage
                src={doctor.avatar}
                alt={doctor.name}
                className="object-cover rounded-sm"
              />
              <AvatarFallback className="rounded-sm font-semibold text-xs">
                {doctor.name.replace(/^Dr\.\s*/, "").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100 m-0 truncate">
                  {doctor.name}
                </h6>
                <Badge
                  variant="outline"
                  className="text-[11px] font-medium border-primary/20 bg-primary/10 text-primary py-0"
                >
                  {doctor.department}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                {doctor.qualification} • {doctor.clinic}
              </p>
            </div>
          </div>
        )}

        {/* Schedule Period & Recurrence */}
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            Schedule Duration & Recurrence
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Clinic Location
              </Label>
              <div className="mt-1">
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Clinic location"
                  className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                From Date
              </Label>
              <div className="mt-1">
                <DatePicker
                  date={fromDate}
                  setDate={setFromDate}
                  className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs"
                  placeholder="Start Date"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                To Date
              </Label>
              <div className="mt-1">
                <DatePicker
                  date={toDate}
                  setDate={setToDate}
                  className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs"
                  placeholder="End Date"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Recurs Every
              </Label>
              <div className="mt-1">
                <Select value={recurrence} onValueChange={setRecurrence}>
                  <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs">
                    <SelectValue placeholder="Recurrence" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm shadow-sm">
                    <SelectItem value="1 Week">1 Week</SelectItem>
                    <SelectItem value="2 Weeks">2 Weeks</SelectItem>
                    <SelectItem value="1 Month">1 Month</SelectItem>
                    <SelectItem value="Custom">Custom Interval</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Timing & Session */}
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary" />
            Shift Hours & Time Slot
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Session Type
              </Label>
              <div className="mt-1">
                <Select value={session} onValueChange={setSession}>
                  <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs">
                    <SelectValue placeholder="Session" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm shadow-sm">
                    <SelectItem value="Morning">Morning Session</SelectItem>
                    <SelectItem value="Noon">Noon / Afternoon</SelectItem>
                    <SelectItem value="Evening">Evening Session</SelectItem>
                    <SelectItem value="Full Day">Full Day Routine</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Shift From Time
              </Label>
              <div className="mt-1">
                <TimePicker
                  value={fromTime}
                  onChange={setFromTime}
                  className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs"
                  placeholder="09:00 AM"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Shift To Time
              </Label>
              <div className="mt-1">
                <TimePicker
                  value={toTime}
                  onChange={setToTime}
                  className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs"
                  placeholder="05:00 PM"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Active Days Selection */}
        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
            Applicable Working Days
          </Label>
          <div className="flex items-center gap-2 flex-wrap">
            {WEEK_DAYS.map((day, idx) => {
              const isSelected = activeDays[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleDay(idx)}
                  className={`w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                  title={`${day.name} (${isSelected ? "Active" : "Off"})`}
                >
                  {day.char}
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onClose(false)}
            className="rounded-sm"
          >
            <X className="w-4 h-4 mr-1.5" />
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs"
          >
            <Save className="w-4 h-4 mr-1.5" />
            Save Schedule
          </Button>
        </div>
      </form>
    </Modal>
  );
};
