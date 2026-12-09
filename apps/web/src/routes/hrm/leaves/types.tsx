/**
 * @file types.tsx
 * @description HRM - Leave Types route wired cleanly to `/clinic/hrm/leave-types`.
 * @module routes/hrm/leaves/types
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { LeaveTypesTableView } from "@/features/hrm/leaves/components/LeaveTypesTableView";
import { AddLeaveTypeModal } from "@/features/hrm/leaves/components/AddLeaveTypeModal";
import { EditLeaveTypeModal } from "@/features/hrm/leaves/components/EditLeaveTypeModal";
import type { LeaveTypeFormData, LeaveTypeItem } from "@/features/hrm/leaves/types/leave";
import {
  useClinicLeaveTypes,
  useLeaveTypeMutations,
  type ApiLeaveTypeRow,
} from "@/lib/hooks/use-hrm";

function adaptApiLeaveType(lt: ApiLeaveTypeRow): LeaveTypeItem {
  return {
    id: lt.id,
    name: lt.leave_type_name || lt.name || "Leave",
    quota: Number(lt.max_days_per_year ?? 12),
    createdOn: lt.created_at ? format(new Date(lt.created_at), "dd MMM yyyy") : "—",
    status: lt.status === "Inactive" ? "Inactive" : "Active",
    description: lt.description || undefined,
  };
}

function LeaveTypesPage() {
  const { data: apiTypes = [] } = useClinicLeaveTypes();
  const { create, update, remove } = useLeaveTypeMutations();
  const leaveTypes = useMemo(() => apiTypes.map(adaptApiLeaveType), [apiTypes]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<LeaveTypeItem | null>(null);

  const handleAddLeaveType = async (data: LeaveTypeFormData) => {
    try {
      await create.mutateAsync({
        name: data.name,
        maxDaysPerYear: data.quota,
        description: data.description,
        status: data.status,
      });
      toast.success("Leave type added");
    } catch {
      toast.error("Failed to create leave type");
    }
  };

  const handleSaveLeaveType = async (updated: LeaveTypeItem) => {
    try {
      await update.mutateAsync({
        id: updated.id,
        name: updated.name,
        maxDaysPerYear: updated.quota,
        description: updated.description,
        status: updated.status,
      });
      toast.success("Leave type updated");
    } catch {
      toast.error("Failed to update leave type");
    }
  };

  const handleDeleteLeaveType = async () => {
    if (!selectedType) return;
    try {
      await remove.mutateAsync(selectedType.id);
      toast.success("Leave type deleted");
      setIsDeleteOpen(false);
      setSelectedType(null);
    } catch {
      toast.error("Failed to delete leave type");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "HRM", path: "#" },
          { title: "Leaves", path: "/hrm/leaves" },
          { title: "Leave Type" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Leave Type
          </Button>
        }
      />

      <LeaveTypesTableView
        leaveTypes={leaveTypes}
        onEdit={(type) => {
          setSelectedType(type);
          setIsEditOpen(true);
        }}
        onDelete={(type) => {
          setSelectedType(type);
          setIsDeleteOpen(true);
        }}
      />

      <AddLeaveTypeModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddLeaveType} />
      <EditLeaveTypeModal
        isOpen={isEditOpen}
        leaveType={selectedType}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedType(null);
        }}
        onSave={handleSaveLeaveType}
      />
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Leave Type"
        description={
          selectedType
            ? `Are you sure you want to delete the "${selectedType.name}" leave type?`
            : "Are you sure you want to delete this leave type?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedType(null);
        }}
        onConfirm={handleDeleteLeaveType}
      />
    </div>
  );
}

export default LeaveTypesPage;
