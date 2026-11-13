/**
 * @file types.tsx
 * @description HRM - Leave Types route component matching leave-type.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb navigation and "+ New Leave Type" action button
 * - TanStack DataTable view with multi-select checkboxes, search, and row action menus
 * - AddLeaveTypeModal dialog (replaces #add_leave_type)
 * - EditLeaveTypeModal dialog (replaces #edit_leave_type)
 * - DeleteConfirmModal dialog (replaces #delete_leave_type)
 *
 * @module routes/hrm/leaves/types
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { LeaveTypesTableView } from "@/features/hrm/leaves/components/LeaveTypesTableView";
import { AddLeaveTypeModal } from "@/features/hrm/leaves/components/AddLeaveTypeModal";
import { EditLeaveTypeModal } from "@/features/hrm/leaves/components/EditLeaveTypeModal";
import { INITIAL_LEAVE_TYPES } from "@/features/hrm/leaves/data/mock-leaves";
import type {
  LeaveTypeItem,
  LeaveTypeFormData,
} from "@/features/hrm/leaves/types/leave";

export const Route = createFileRoute("/hrm/leaves/types")({
  component: LeaveTypesPage,
});

function LeaveTypesPage() {
  const [leaveTypes, setLeaveTypes] = useState<LeaveTypeItem[]>(INITIAL_LEAVE_TYPES);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<LeaveTypeItem | null>(null);

  // Handle Add Leave Type
  const handleAddLeaveType = (data: LeaveTypeFormData) => {
    const newType: LeaveTypeItem = {
      id: `lt-${Date.now()}`,
      name: data.name,
      quota: data.quota,
      createdOn: format(new Date(), "dd MMM yyyy"),
      status: data.status,
      description: data.description,
    };

    setLeaveTypes((prev) => [newType, ...prev]);
  };

  // Handle Edit Leave Type
  const handleSaveLeaveType = (updated: LeaveTypeItem) => {
    setLeaveTypes((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
  };

  // Handle Delete Leave Type
  const handleDeleteLeaveType = () => {
    if (!selectedType) return;
    setLeaveTypes((prev) => prev.filter((t) => t.id !== selectedType.id));
    setIsDeleteOpen(false);
    setSelectedType(null);
  };

  const handleTriggerEdit = (type: LeaveTypeItem) => {
    setSelectedType(type);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (type: LeaveTypeItem) => {
    setSelectedType(type);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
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

      {/* TanStack Data Table */}
      <LeaveTypesTableView
        leaveTypes={leaveTypes}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Add Leave Type Modal */}
      <AddLeaveTypeModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddLeaveType}
      />

      {/* Edit Leave Type Modal */}
      <EditLeaveTypeModal
        isOpen={isEditOpen}
        leaveType={selectedType}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedType(null);
        }}
        onSave={handleSaveLeaveType}
      />

      {/* Delete Leave Type Confirmation Modal */}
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
