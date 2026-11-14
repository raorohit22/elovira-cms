/**
 * @file index.tsx
 * @description HRM - Leaves directory route component matching leaves.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb navigation and "+ New Leave" action button
 * - 4 KPI overview cards (Total Present, Planned Leaves, Unplanned Leaves, Pending Requests)
 * - TanStack DataTable view with multi-select checkboxes, search, date range picker, and row action menus
 * - AddLeaveModal dialog (replaces #add_leave)
 * - EditLeaveModal dialog (replaces #edit_leave)
 * - DeleteConfirmModal dialog (replaces #delete_leave)
 *
 * @module routes/hrm/leaves/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { LeaveStatCards } from "@/features/hrm/leaves/components/LeaveStatCards";
import { LeavesTableView } from "@/features/hrm/leaves/components/LeavesTableView";
import { AddLeaveModal } from "@/features/hrm/leaves/components/AddLeaveModal";
import { EditLeaveModal } from "@/features/hrm/leaves/components/EditLeaveModal";
import {
  INITIAL_LEAVES,
  MOCK_EMPLOYEES,
} from "@/features/hrm/leaves/data/mock-leaves";
import type {
  LeaveRequest,
  LeaveFormData,
} from "@/features/hrm/leaves/types/leave";

export const Route = createFileRoute("/hrm/leaves/")({
  component: LeavesPage,
});

function adaptApiLeave(l: any): LeaveRequest {
  const start = l.start_date ? new Date(l.start_date) : new Date();
  const end = l.end_date ? new Date(l.end_date) : new Date();
  let leaveType: "Sick Leave" | "Casual Leave" | "Emergency" | "Vacation" = "Casual Leave";
  if (l.leave_type_name?.includes("Sick") || l.leave_type_name?.includes("Medical")) leaveType = "Sick Leave";
  else if (l.leave_type_name?.includes("Privilege") || l.leave_type_name?.includes("Annual")) leaveType = "Vacation";

  let status: "Approved" | "Rejected" | "Pending" = "Pending";
  if (l.status === "APPROVED") status = "Approved";
  else if (l.status === "REJECTED") status = "Rejected";

  return {
    id: l.id,
    employeeId: l.employee_number || "EMP-001",
    employeeName: `${l.first_name} ${l.last_name}`,
    employeeAvatar: "",
    leaveType,
    fromDate: format(start, "dd MMM yyyy"),
    toDate: format(end, "dd MMM yyyy"),
    daysCount: Math.round(Number(l.total_days || 1)),
    appliedOn: format(new Date(), "dd MMM yyyy"),
    reason: l.reason || "Personal leave request",
    status,
  };
}

function LeavesPage() {
  const { data: apiLeaves } = useQuery<any[]>({
    queryKey: ["clinic-leaves"],
    queryFn: () => apiClient.get<any[]>("/clinic/hrm/leaves"),
  });

  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);

  useEffect(() => {
    if (apiLeaves && apiLeaves.length > 0) {
      setLeaves(apiLeaves.map(adaptApiLeave));
    }
  }, [apiLeaves]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);

  // Handle Add New Leave
  const handleAddLeave = (data: LeaveFormData) => {
    const matchedEmp = MOCK_EMPLOYEES.find((e) => e.name === data.employeeName);
    const newId = `EMP0${Math.floor(21 + Math.random() * 50)}`;

    const newLeave: LeaveRequest = {
      id: newId,
      employeeId: matchedEmp?.id || `emp-${Date.now()}`,
      employeeName: data.employeeName,
      employeeAvatar: matchedEmp?.avatar || MOCK_EMPLOYEES[0].avatar,
      leaveType: data.leaveType,
      fromDate: format(data.fromDate, "dd MMM yyyy"),
      toDate: format(data.toDate, "dd MMM yyyy"),
      daysCount: data.daysCount,
      appliedOn: format(new Date(), "dd MMM yyyy"),
      status: data.status || "Pending",
      duration: data.duration,
      reason: data.reason,
    };

    setLeaves((prev) => [newLeave, ...prev]);
  };

  // Handle Edit Leave
  const handleSaveLeave = (updated: LeaveRequest) => {
    setLeaves((prev) =>
      prev.map((l) => (l.id === updated.id ? updated : l))
    );
  };

  // Handle Delete Leave
  const handleDeleteLeave = () => {
    if (!selectedLeave) return;
    setLeaves((prev) => prev.filter((l) => l.id !== selectedLeave.id));
    setIsDeleteOpen(false);
    setSelectedLeave(null);
  };

  const handleTriggerEdit = (leave: LeaveRequest) => {
    setSelectedLeave(leave);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (leave: LeaveRequest) => {
    setSelectedLeave(leave);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "HRM", path: "#" },
          { title: "Leaves" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Leave
          </Button>
        }
      />

      {/* 4 KPI Overview Cards */}
      <LeaveStatCards />

      {/* TanStack Data Table with Search, Date Picker, and Actions */}
      <LeavesTableView
        leaves={leaves}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Add Leave Modal */}
      <AddLeaveModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddLeave}
      />

      {/* Edit Leave Modal */}
      <EditLeaveModal
        isOpen={isEditOpen}
        leave={selectedLeave}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedLeave(null);
        }}
        onSave={handleSaveLeave}
      />

      {/* Delete Leave Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Leave"
        description={
          selectedLeave
            ? `Are you sure you want to delete the leave request #${selectedLeave.id} for ${selectedLeave.employeeName}?`
            : "Are you sure you want to delete this leave request?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedLeave(null);
        }}
        onConfirm={handleDeleteLeave}
      />
    </div>
  );
}

export default LeavesPage;
