/**
 * @file AddLeaveModal.tsx
 * @description Centered Modal dialog for requesting/creating a new employee leave.
 * Replaces #add_leave in leaves.html.
 *
 * Implements:
 * - Employee selection dropdown with avatars
 * - Leave Type selection (Sick Leave, Casual Leave, Emergency, Vacation, Maternity, Paternity)
 * - Standardized DatePickers for From Date and To Date
 * - Automatic day count calculation with manual override option
 * - Duration selector (Full Day vs Half Day)
 * - Reason for leave textarea
 *
 * @module features/hrm/leaves/components/AddLeaveModal
 */

import React, { useState } from "react";
import { differenceInCalendarDays } from "date-fns";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  LeaveFormData,
  LeaveCategory,
  LeaveDuration,
} from "../types/leave";
import { MOCK_EMPLOYEES, LEAVE_CATEGORIES } from "../data/mock-leaves";

export interface AddLeaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (formData: LeaveFormData) => void;
}

export const AddLeaveModal: React.FC<AddLeaveModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [employeeName, setEmployeeName] = useState(MOCK_EMPLOYEES[0]?.name || "");
  const [leaveType, setLeaveType] = useState<LeaveCategory>("Sick Leave");
  const [fromDate, setFromDate] = useState<Date | undefined>(new Date());
  const [toDate, setToDate] = useState<Date | undefined>(new Date());
  const [daysCount, setDaysCount] = useState<number>(1);
  const [duration, setDuration] = useState<LeaveDuration>("Full Day");
  const [reason, setReason] = useState("");

  const resetForm = () => {
    setEmployeeName(MOCK_EMPLOYEES[0]?.name || "");
    setLeaveType("Sick Leave");
    setFromDate(new Date());
    setToDate(new Date());
    setDaysCount(1);
    setDuration("Full Day");
    setReason("");
  };

  const handleFromDateChange = (date: Date | undefined) => {
    setFromDate(date);
    if (date && toDate) {
      const diff = Math.max(1, differenceInCalendarDays(toDate, date) + 1);
      setDaysCount(diff);
    }
  };

  const handleToDateChange = (date: Date | undefined) => {
    setToDate(date);
    if (fromDate && date) {
      const diff = Math.max(1, differenceInCalendarDays(date, fromDate) + 1);
      setDaysCount(diff);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeName.trim() || !fromDate || !toDate) return;

    onAdd({
      employeeName,
      leaveType,
      fromDate,
      toDate,
      daysCount: Math.max(1, daysCount),
      duration,
      reason: reason.trim(),
      status: "Approved",
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Add New Leave"
      className="sm:max-w-lg"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Employee Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Employee <span className="text-rose-500">*</span>
          </label>
          <Select value={employeeName} onValueChange={setEmployeeName}>
            <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700">
              <SelectValue placeholder="Select Employee" />
            </SelectTrigger>
            <SelectContent>
              {MOCK_EMPLOYEES.map((emp) => (
                <SelectItem key={emp.id} value={emp.name} className="text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={emp.avatar}
                      alt={emp.name}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span>{emp.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Leave Type */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Leave Type <span className="text-rose-500">*</span>
          </label>
          <Select
            value={leaveType}
            onValueChange={(val) => setLeaveType(val as LeaveCategory)}
          >
            <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700">
              <SelectValue placeholder="Select Leave Type" />
            </SelectTrigger>
            <SelectContent>
              {LEAVE_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat} className="text-xs">
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date Ranges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              From Date <span className="text-rose-500">*</span>
            </label>
            <DatePicker
              date={fromDate}
              setDate={handleFromDateChange}
              placeholder="Pick start date"
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              To Date <span className="text-rose-500">*</span>
            </label>
            <DatePicker
              date={toDate}
              setDate={handleToDateChange}
              placeholder="Pick end date"
              className="h-9 text-xs"
            />
          </div>
        </div>

        {/* No of Days & Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              No of Days <span className="text-rose-500">*</span>
            </label>
            <Input
              type="number"
              min="1"
              value={daysCount}
              onChange={(e) => setDaysCount(parseInt(e.target.value) || 1)}
              required
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Leave Duration
            </label>
            <Select
              value={duration}
              onValueChange={(val) => setDuration(val as LeaveDuration)}
            >
              <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700">
                <SelectValue placeholder="Select Duration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Full Day" className="text-xs">
                  Full Day
                </SelectItem>
                <SelectItem value="Half Day" className="text-xs">
                  Half Day
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Reason for Leave */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Reason for Leave
          </label>
          <Textarea
            placeholder="Provide context or explanation for this leave request..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="text-xs resize-none"
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Add New Leave
          </Button>
        </div>
      </form>
    </Modal>
  );
};
