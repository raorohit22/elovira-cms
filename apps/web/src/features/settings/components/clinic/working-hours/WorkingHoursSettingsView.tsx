/**
 * @file WorkingHoursSettingsView.tsx
 * @description Working hours configuration form matching working-hours-settings.html.
 * Allows managing daily clinic operating shifts, breaks, productive time, and lunch periods.
 *
 * @module features/settings/components/clinic/working-hours/WorkingHoursSettingsView
 */

import React, { useState } from "react";
import { Clock, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INITIAL_WORKING_HOURS_CONFIG } from "../../../data/mock-settings-data";
import type { WorkingHoursConfig, BreakHourItem } from "../../../types/settings";

export const WorkingHoursSettingsView: React.FC = () => {
  const [config, setConfig] = useState<WorkingHoursConfig>(INITIAL_WORKING_HOURS_CONFIG);

  /** Updates expected productive time */
  const handleProductiveTimeChange = (time: string) => {
    setConfig((prev) => ({ ...prev, productiveTime: time }));
  };

  /** Toggle active status for a specific day of the week */
  const handleToggleDay = (dayName: string, isEnabled: boolean) => {
    setConfig((prev) => ({
      ...prev,
      workingDays: prev.workingDays.map((d) =>
        d.day === dayName ? { ...d, isEnabled } : d
      ),
    }));
  };

  /** Update shift hours for a day */
  const handleUpdateTime = (
    dayName: string,
    field: "startTime" | "endTime",
    val: string
  ) => {
    setConfig((prev) => ({
      ...prev,
      workingDays: prev.workingDays.map((d) =>
        d.day === dayName ? { ...d, [field]: val } : d
      ),
    }));
  };

  /** Add a new break hour item */
  const handleAddBreak = () => {
    const newBreak: BreakHourItem = {
      id: `bh-${Date.now()}`,
      title: "Afternoon Break",
      startTime: "03:30 PM",
      endTime: "04:00 PM",
    };
    setConfig((prev) => ({
      ...prev,
      breakHours: [...prev.breakHours, newBreak],
    }));
  };

  /** Remove a break hour item */
  const handleRemoveBreak = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      breakHours: prev.breakHours.filter((b) => b.id !== id),
    }));
  };

  /** Update break hour field */
  const handleUpdateBreak = (
    id: string,
    field: keyof BreakHourItem,
    val: string
  ) => {
    setConfig((prev) => ({
      ...prev,
      breakHours: prev.breakHours.map((b) =>
        b.id === id ? { ...b, [field]: val } : b
      ),
    }));
  };

  /** Reset to default */
  const handleCancel = () => {
    setConfig(INITIAL_WORKING_HOURS_CONFIG);
  };

  /** Submit changes */
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // In a production app, persist to API
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Expected Productive Time */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <Label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Expected Productive Time <span className="text-rose-500">*</span>
          </Label>
          <p className="text-xs text-slate-500 mt-0.5">
            Target direct patient consultation hours per day
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Input
              type="text"
              value={config.productiveTime}
              onChange={(e) => handleProductiveTimeChange(e.target.value)}
              className="h-9 w-28 text-xs rounded-xs pr-8 font-medium"
            />
            <Clock className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            Hours / Day
          </span>
        </div>
      </div>

      {/* Working Days Schedule */}
      <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Working Days
        </h6>

        <div className="space-y-2.5">
          {config.workingDays.map((day) => (
            <div
              key={day.day}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-xs bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center gap-3 w-36">
                <Switch
                  checked={day.isEnabled}
                  onCheckedChange={(checked) => handleToggleDay(day.day, checked)}
                  aria-label={`Enable working day ${day.day}`}
                />
                <span
                  className={`text-xs font-medium ${
                    day.isEnabled
                      ? "text-slate-800 dark:text-slate-200"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {day.day}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Input
                    type="text"
                    disabled={!day.isEnabled}
                    value={day.startTime}
                    onChange={(e) =>
                      handleUpdateTime(day.day, "startTime", e.target.value)
                    }
                    className="h-8 w-28 text-xs rounded-xs pr-7 disabled:opacity-50"
                  />
                  <Clock className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <span className="text-xs text-slate-500">to</span>
                <div className="relative">
                  <Input
                    type="text"
                    disabled={!day.isEnabled}
                    value={day.endTime}
                    onChange={(e) =>
                      handleUpdateTime(day.day, "endTime", e.target.value)
                    }
                    className="h-8 w-28 text-xs rounded-xs pr-7 disabled:opacity-50"
                  />
                  <Clock className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Break Hours */}
      <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
            Break Hours
          </h6>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAddBreak}
            className="text-xs h-7 px-2.5 rounded-sm gap-1 border-slate-200 dark:border-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New
          </Button>
        </div>

        <div className="space-y-2">
          {config.breakHours.map((breakItem) => (
            <div
              key={breakItem.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-xs bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800"
            >
              <Input
                type="text"
                value={breakItem.title}
                onChange={(e) =>
                  handleUpdateBreak(breakItem.id, "title", e.target.value)
                }
                className="h-8 w-44 text-xs rounded-xs font-medium"
              />

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Input
                    type="text"
                    value={breakItem.startTime}
                    onChange={(e) =>
                      handleUpdateBreak(breakItem.id, "startTime", e.target.value)
                    }
                    className="h-8 w-28 text-xs rounded-xs pr-7"
                  />
                  <Clock className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <span className="text-xs text-slate-500">to</span>
                <div className="relative">
                  <Input
                    type="text"
                    value={breakItem.endTime}
                    onChange={(e) =>
                      handleUpdateBreak(breakItem.id, "endTime", e.target.value)
                    }
                    className="h-8 w-28 text-xs rounded-xs pr-7"
                  />
                  <Clock className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveBreak(breakItem.id)}
                  className="h-8 w-8 rounded-xs border border-slate-200 dark:border-slate-700 hover:text-rose-600"
                  aria-label={`Remove ${breakItem.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lunch Hours */}
      <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h6 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
          Lunch Hours
        </h6>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2.5 rounded-xs bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            Lunch Break
          </span>

          <div className="flex items-center gap-2 flex-wrap">
            <Select
              value={config.lunchDuration}
              onValueChange={(val) =>
                setConfig((prev) => ({ ...prev, lunchDuration: val }))
              }
            >
              <SelectTrigger className="h-8 w-28 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="15 Mins">15 Mins</SelectItem>
                <SelectItem value="30 Mins">30 Mins</SelectItem>
                <SelectItem value="45 Mins">45 Mins</SelectItem>
                <SelectItem value="60 Mins">60 Mins</SelectItem>
              </SelectContent>
            </Select>

            <span className="text-xs text-slate-500 whitespace-nowrap">
              Lunch at
            </span>

            <Select
              value={config.lunchTime}
              onValueChange={(val) =>
                setConfig((prev) => ({ ...prev, lunchTime: val }))
              }
            >
              <SelectTrigger className="h-8 w-32 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="11 AM">11:00 AM</SelectItem>
                <SelectItem value="12:00 PM">12:00 PM</SelectItem>
                <SelectItem value="01:00 PM">01:00 PM</SelectItem>
                <SelectItem value="02:00 PM">02:00 PM</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCancel}
          className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
};
