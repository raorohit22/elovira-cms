/**
 * @file DoctorLeavesView.tsx
 * @description Doctor Portal Leave management and request view matching doctors-leaves.html.
 *
 * Implements:
 * - 4 Leave Balance summary tiles (Medical, Casual, Annual, Other).
 * - Leaves history table with status badges and deletion triggers.
 * - Add New Leave request modal dialog with reactive list updates.
 *
 * @module features/doctor-portal/leaves/components/DoctorLeavesView
 */

import React, { useState } from "react";
import {
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface LeaveRecord {
  id: string;
  leaveType: string;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: "Approved" | "Pending" | "Rejected";
}

const INITIAL_LEAVES: LeaveRecord[] = [
  {
    id: "lv-1",
    leaveType: "Medical Leave",
    from: "12 May 2025",
    to: "14 May 2025",
    days: 3,
    reason: "Undergoing minor dental surgery and recovery.",
    status: "Approved",
  },
  {
    id: "lv-2",
    leaveType: "Casual Leave",
    from: "04 Jun 2025",
    to: "05 Jun 2025",
    days: 2,
    reason: "Attending family milestone event in Chicago.",
    status: "Pending",
  },
  {
    id: "lv-3",
    leaveType: "Annual Leave",
    from: "15 Jul 2025",
    to: "21 Jul 2025",
    days: 7,
    reason: "Summer vacation with family.",
    status: "Approved",
  },
  {
    id: "lv-4",
    leaveType: "Emergency Leave",
    from: "10 Mar 2025",
    to: "11 Mar 2025",
    days: 2,
    reason: "Family emergency travel.",
    status: "Rejected",
  },
];

export const DoctorLeavesView: React.FC = () => {
  const [leaves, setLeaves] = useState<LeaveRecord[]>(INITIAL_LEAVES);
  const [modalOpen, setModalOpen] = useState(false);

  // Modal Form State
  const [leaveType, setLeaveType] = useState("Medical Leave");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [daysCount, setDaysCount] = useState(1);
  const [reason, setReason] = useState("");

  const handleAddLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) {
      toast.error("Please enter both start and end dates");
      return;
    }
    const newRecord: LeaveRecord = {
      id: `lv-${Date.now()}`,
      leaveType,
      from,
      to,
      days: Number(daysCount) || 1,
      reason: reason || "Personal reasons",
      status: "Pending",
    };
    setLeaves((prev) => [newRecord, ...prev]);
    setModalOpen(false);
    setReason("");
    toast.success("Leave request submitted for clinic administrator approval");
  };

  const handleDelete = (id: string) => {
    setLeaves((prev) => prev.filter((item) => item.id !== id));
    toast.info("Leave request deleted");
  };

  const getStatusBadge = (status: LeaveRecord["status"]) => {
    switch (status) {
      case "Approved":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle className="w-3 h-3" /> Approved
          </span>
        );
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* 4 Leave Balances KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
            Medical Leave
          </p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              08 <span className="text-xs font-normal text-slate-400">/ 12 Days</span>
            </h3>
            <span className="text-[11px] font-semibold text-emerald-600">
              Used: 04
            </span>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
            Casual Leave
          </p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              10 <span className="text-xs font-normal text-slate-400">/ 12 Days</span>
            </h3>
            <span className="text-[11px] font-semibold text-emerald-600">
              Used: 02
            </span>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
            Annual Leave
          </p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              14 <span className="text-xs font-normal text-slate-400">/ 20 Days</span>
            </h3>
            <span className="text-[11px] font-semibold text-emerald-600">
              Used: 06
            </span>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
            Special Leave
          </p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              05 <span className="text-xs font-normal text-slate-400">/ 05 Days</span>
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Used: 00
            </span>
          </div>
        </div>
      </div>

      {/* Header Bar with Action Button */}
      <div className="flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Leave History
        </h5>
        <Button
          onClick={() => setModalOpen(true)}
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
        >
          <Plus className="w-3.5 h-3.5 mr-1" />
          Add New Leave
        </Button>
      </div>

      {/* Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold">
                <th className="py-2.5 px-4">Leave Type</th>
                <th className="py-2.5 px-4">From</th>
                <th className="py-2.5 px-4">To</th>
                <th className="py-2.5 px-4">No of Days</th>
                <th className="py-2.5 px-4">Reason</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {leaves.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.leaveType}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.from}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.to}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {item.days} {item.days > 1 ? "Days" : "Day"}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {item.reason}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {getStatusBadge(item.status)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-slate-400 hover:text-danger rounded-xs"
                      onClick={() => handleDelete(item.id)}
                      title="Cancel Request"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Leave Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md rounded-xs p-5">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Apply For Leave
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddLeave} className="space-y-3 mt-2 text-xs">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Leave Type
              </label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                className="w-full h-8 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-xs"
              >
                <option value="Medical Leave">Medical Leave</option>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Annual Leave">Annual Leave</option>
                <option value="Special Leave">Special Leave</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  From Date
                </label>
                <Input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="h-8 text-xs rounded-xs"
                  required
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  To Date
                </label>
                <Input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="h-8 text-xs rounded-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Number of Days
              </label>
              <Input
                type="number"
                min="1"
                max="30"
                value={daysCount}
                onChange={(e) => setDaysCount(Number(e.target.value))}
                className="h-8 text-xs rounded-xs"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Reason for Leave
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Brief reason for your absence..."
                rows={3}
                className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 text-xs"
                required
              />
            </div>

            <DialogFooter className="pt-2 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalOpen(false)}
                className="h-8 text-xs rounded-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary hover:bg-primary/95 text-white"
              >
                Submit Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
