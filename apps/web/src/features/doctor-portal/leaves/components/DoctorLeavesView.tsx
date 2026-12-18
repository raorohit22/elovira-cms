/**
 * @file DoctorLeavesView.tsx
 * @description Doctor Portal Leave management and request view wired to PostgreSQL hr_leave_applications.
 *
 * Implements:
 * - 4 Leave Balance summary tiles (Medical, Casual, Annual, Other).
 * - Leaves history table with status badges and deletion triggers.
 * - Add New Leave request modal dialog with reactive list updates.
 *
 * @module features/doctor-portal/leaves/components/DoctorLeavesView
 */

import React, { useState } from "react";
import { Plus, Clock, CheckCircle, XCircle } from "lucide-react";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import {
  useDoctorLeaves,
  type DoctorLeaveRecord,
} from "@/lib/hooks/use-doctor-portal";
import { ApplyLeaveModal } from "./ApplyLeaveModal";

export const DoctorLeavesView: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const { data, isLoading } = useDoctorLeaves();

  const summary = data?.summary ?? {
    medical: 8,
    casual: 10,
    annual: 14,
    other: 5,
  };
  const leaves: DoctorLeaveRecord[] = data?.leaves ?? [];

  const getStatusBadge = (status: DoctorLeaveRecord["status"]) => {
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
              {String(summary.medical).padStart(2, "0")} <span className="text-xs font-normal text-slate-400">/ 12 Days</span>
            </h3>
            <span className="text-[11px] font-semibold text-emerald-600">
              Used: {String(Math.max(0, 12 - summary.medical)).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
            Casual Leave
          </p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {String(summary.casual).padStart(2, "0")} <span className="text-xs font-normal text-slate-400">/ 12 Days</span>
            </h3>
            <span className="text-[11px] font-semibold text-emerald-600">
              Used: {String(Math.max(0, 12 - summary.casual)).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
            Annual Leave
          </p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {String(summary.annual).padStart(2, "0")} <span className="text-xs font-normal text-slate-400">/ 20 Days</span>
            </h3>
            <span className="text-[11px] font-semibold text-emerald-600">
              Used: {String(Math.max(0, 20 - summary.annual)).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
            Special Leave
          </p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {String(summary.other).padStart(2, "0")} <span className="text-xs font-normal text-slate-400">/ 05 Days</span>
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Used: {String(Math.max(0, 5 - summary.other)).padStart(2, "0")}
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
        <Table className="text-xs">
          <TableHeader>
            <TableRow className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-50/75">
              <TableHead className="py-2.5 px-4 h-auto">Leave Type</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">From</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">To</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">No. of Days</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Reason</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-slate-500">
                  Loading leave applications from database...
                </TableCell>
              </TableRow>
            ) : leaves.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-slate-500">
                  No leave applications recorded.
                </TableCell>
              </TableRow>
            ) : (
              leaves.map((item) => (
                <TableRow
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <TableCell className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.leaveType}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.from}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.to}
                  </TableCell>
                  <TableCell className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.days} {item.days === 1 ? "Day" : "Days"}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                    {item.reason}
                  </TableCell>
                  <TableCell className="py-3 px-4 whitespace-nowrap">
                    {getStatusBadge(item.status)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add New Leave Modal */}
      <ApplyLeaveModal
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
};
