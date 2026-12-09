/**
 * @file index.tsx
 * @description HRM - Leaves directory route wired cleanly to `/clinic/hrm/leaves`.
 * @module routes/hrm/leaves/index
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { LeaveStatCards } from "@/features/hrm/leaves/components/LeaveStatCards";
import { LeavesTableView } from "@/features/hrm/leaves/components/LeavesTableView";
import { AddLeaveModal } from "@/features/hrm/leaves/components/AddLeaveModal";
import { EditLeaveModal } from "@/features/hrm/leaves/components/EditLeaveModal";
import type { LeaveCategory, LeaveDuration, LeaveFormData, LeaveRequest, LeaveStatus } from "@/features/hrm/leaves/types/leave";
import {
  useClinicLeaves,
  useClinicLeaveTypes,
  useClinicStaffList,
  useLeaveMutations,
  type ApiLeaveRow,
} from "@/lib/hooks/use-hrm";

function normalizeLeaveCategory(name?: string): LeaveCategory {
  if (!name) return "Casual Leave";
  if (name.includes("Sick") || name.includes("Medical")) return "Sick Leave";
  if (name.includes("Emergency")) return "Emergency";
  if (name.includes("Vacation") || name.includes("Privilege") || name.includes("Annual")) return "Vacation";
  if (name.includes("Maternity")) return "Maternity";
  if (name.includes("Paternity")) return "Paternity";
  return "Casual Leave";
}

function adaptApiLeave(l: ApiLeaveRow): LeaveRequest {
  const start = l.start_date ? new Date(l.start_date) : new Date();
  const end = l.end_date ? new Date(l.end_date) : new Date();
  const applied = l.created_at ? new Date(l.created_at) : start;
  const upper = String(l.status || "").toUpperCase();
  const status: LeaveStatus = upper === "APPROVED" ? "Approved" : upper === "REJECTED" ? "Rejected" : "Pending";

  return {
    id: l.id,
    employeeId: l.employee_number || l.employee_id,
    employeeName: `${l.first_name || ""} ${l.last_name || ""}`.trim() || "Staff Member",
    employeeAvatar: "",
    leaveType: normalizeLeaveCategory(l.leave_type_name),
    fromDate: format(start, "dd MMM yyyy"),
    toDate: format(end, "dd MMM yyyy"),
    daysCount: Math.max(1, Math.round(Number(l.total_days || 1))),
    appliedOn: format(applied, "dd MMM yyyy"),
    duration: (l.duration_type as LeaveDuration) || "Full Day",
    reason: l.reason || "Leave request",
    status,
  };
}

function LeavesPage() {
  const { data: apiLeaves = [] } = useClinicLeaves();
  const { data: staffRows = [] } = useClinicStaffList();
  const { data: leaveTypes = [] } = useClinicLeaveTypes();
  const { createLeave, updateLeaveStatus, deleteLeave } = useLeaveMutations();
  const leaves = useMemo(() => apiLeaves.map(adaptApiLeave), [apiLeaves]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);

  const handleAddLeave = async (data: LeaveFormData) => {
    const matchedEmp = staffRows.find(
      (e) => `${e.first_name} ${e.last_name}`.trim().toLowerCase() === data.employeeName.trim().toLowerCase(),
    );
    const matchedType =
      leaveTypes.find((lt) => (lt.leave_type_name || lt.name || "").toLowerCase() === String(data.leaveType).toLowerCase()) ||
      leaveTypes[0];

    if (!matchedEmp?.id || !matchedType?.id) {
      toast.error("Please select an existing staff member and leave type");
      return;
    }

    try {
      await createLeave.mutateAsync({
        employeeId: matchedEmp.id,
        leaveTypeId: matchedType.id,
        fromDate: format(data.fromDate, "yyyy-MM-dd"),
        toDate: format(data.toDate, "yyyy-MM-dd"),
        totalDays: data.daysCount,
        durationType: data.duration,
        reason: data.reason,
      });
      toast.success("Leave request submitted");
    } catch {
      toast.error("Failed to create leave request");
    }
  };

  const handleSaveLeave = async (updated: LeaveRequest) => {
    try {
      await updateLeaveStatus.mutateAsync({
        id: updated.id,
        status: updated.status.toUpperCase(),
      });
      toast.success("Leave request updated");
    } catch {
      toast.error("Failed to update leave status");
    }
  };

  const handleDeleteLeave = async () => {
    if (!selectedLeave) return;
    try {
      await deleteLeave.mutateAsync(selectedLeave.id);
      toast.success("Leave request removed");
      setIsDeleteOpen(false);
      setSelectedLeave(null);
    } catch {
      toast.error("Failed to delete leave request");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "HRM", path: "#" }, { title: "Leaves" }]}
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

      <LeaveStatCards leaves={leaves} totalStaff={staffRows.length} />

      <LeavesTableView
        leaves={leaves}
        onEdit={(leave) => {
          setSelectedLeave(leave);
          setIsEditOpen(true);
        }}
        onDelete={(leave) => {
          setSelectedLeave(leave);
          setIsDeleteOpen(true);
        }}
      />

      <AddLeaveModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddLeave} />
      <EditLeaveModal
        isOpen={isEditOpen}
        leave={selectedLeave}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedLeave(null);
        }}
        onSave={handleSaveLeave}
      />
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Leave"
        description={
          selectedLeave
            ? `Are you sure you want to delete the leave request for ${selectedLeave.employeeName}?`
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
