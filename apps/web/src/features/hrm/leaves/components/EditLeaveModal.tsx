/**
 * @file EditLeaveModal.tsx
 * @description Centered Modal dialog for updating an existing leave application.
 * Replaces #edit_leave in leaves.html.
 *
 * Implements:
 * - Pre-filled Employee and Leave Type selectors
 * - From Date and To Date pickers
 * - Days count and duration modifier
 * - Approval status selector (Approved, Rejected, Pending)
 * - Reason for leave textarea
 *
 * @module features/hrm/leaves/components/EditLeaveModal
 */

import React, { useEffect, useMemo, useState } from "react";
import { parse, format, differenceInCalendarDays, isValid } from "date-fns";
import {
  Modal,
  Button,
  Input,
  Textarea,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { useClinicLeaveTypes, useClinicStaffList } from "@/lib/hooks/use-hrm";
import type {
  LeaveRequest,
  LeaveCategory,
  LeaveDuration,
  LeaveStatus,
} from "../types/leave";

export interface EditLeaveModalProps {
  isOpen: boolean;
  leave: LeaveRequest | null;
  onClose: () => void;
  onSave: (updated: LeaveRequest) => void;
}

export const EditLeaveModal: React.FC<EditLeaveModalProps> = ({
  isOpen,
  leave,
  onClose,
  onSave,
}) => {
  const { data: staffRows = [] } = useClinicStaffList();
  const { data: leaveTypeRows = [] } = useClinicLeaveTypes();

  const employees = useMemo(
    () =>
      staffRows.map((s) => ({
        id: s.id,
        name: `${s.first_name} ${s.last_name}`.trim() || s.employee_number,
      })),
    [staffRows],
  );
  const leaveCategories = useMemo<string[]>(
    () => leaveTypeRows.map((t) => t.leave_type_name || t.name || "").filter(Boolean),
    [leaveTypeRows],
  );
  const [employeeName, setEmployeeName] = useState("");
  const [leaveType, setLeaveType] = useState<LeaveCategory>("Sick Leave");
  const [fromDate, setFromDate] = useState<Date | undefined>(new Date());
  const [toDate, setToDate] = useState<Date | undefined>(new Date());
  const [daysCount, setDaysCount] = useState<number>(1);
  const [duration, setDuration] = useState<LeaveDuration>("Full Day");
  const [status, setStatus] = useState<LeaveStatus>("Approved");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (leave) {
      setEmployeeName(leave.employeeName);
      setLeaveType(leave.leaveType);

      // Attempt parsing fromDate
      try {
        const parsedFrom = parse(leave.fromDate, "dd MMM yyyy", new Date());
        setFromDate(isValid(parsedFrom) ? parsedFrom : new Date());
      } catch {
        setFromDate(new Date());
      }

      // Attempt parsing toDate
      try {
        const parsedTo = parse(leave.toDate, "dd MMM yyyy", new Date());
        setToDate(isValid(parsedTo) ? parsedTo : new Date());
      } catch {
        setToDate(new Date());
      }

      setDaysCount(leave.daysCount || 1);
      setDuration(leave.duration || "Full Day");
      setStatus(leave.status);
      setReason(leave.reason || "");
    }
  }, [leave]);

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
    if (!leave || !fromDate || !toDate) return;

    onSave({
      ...leave,
      employeeName,
      employeeAvatar: leave.employeeAvatar,
      leaveType,
      fromDate: format(fromDate, "dd MMM yyyy"),
      toDate: format(toDate, "dd MMM yyyy"),
      daysCount: Math.max(1, daysCount),
      duration,
      status,
      reason: reason.trim(),
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Leave"
      className="sm:max-w-lg"
      bodyClassName="p-6 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Employee */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Employee <span className="text-rose-500">*</span>
          </label>
          <Select value={employeeName} onValueChange={setEmployeeName}>
            <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700">
              <SelectValue placeholder="Select Employee" />
            </SelectTrigger>
            <SelectContent>
              {employees.map((emp) => (
                <SelectItem key={emp.id} value={emp.name} className="text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                      {emp.name.slice(0, 2).toUpperCase()}
                    </span>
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
              {leaveCategories.map((cat) => (
                <SelectItem key={cat} value={cat} className="text-xs">
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* From Date & To Date */}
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

        {/* Days count & Duration */}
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

        {/* Status Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Approval Status
          </label>
          <Select
            value={status}
            onValueChange={(val) => setStatus(val as LeaveStatus)}
          >
            <SelectTrigger className="h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700">
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Approved" className="text-xs">
                Approved
              </SelectItem>
              <SelectItem value="Rejected" className="text-xs">
                Rejected
              </SelectItem>
              <SelectItem value="Pending" className="text-xs">
                Pending
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Reason */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Reason for Leave
          </label>
          <Textarea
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
            onClick={onClose}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
