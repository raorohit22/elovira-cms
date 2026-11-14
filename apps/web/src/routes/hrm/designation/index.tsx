/**
 * @file index.tsx
 * @description HRM - Designation directory route component matching designation.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb navigation and "+ Add New Designation" primary button
 * - TanStack DataTable view with multi-select checkboxes, search, filter, export, and row action menus
 * - AddDesignationModal dialog (replaces #add_designation)
 * - EditDesignationModal dialog (replaces #edit_designation)
 * - DeleteConfirmModal dialog (replaces #delete_designation)
 *
 * @module routes/hrm/designation/index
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

import { DesignationsTableView } from "@/features/hrm/designation/components/DesignationsTableView";
import { AddDesignationModal } from "@/features/hrm/designation/components/AddDesignationModal";
import { EditDesignationModal } from "@/features/hrm/designation/components/EditDesignationModal";
import { INITIAL_DESIGNATIONS } from "@/features/hrm/designation/data/mock-designations";
import type {
  Designation,
  DesignationFormData,
} from "@/features/hrm/designation/types/designation";

export const Route = createFileRoute("/hrm/designation/")({
  component: DesignationPage,
});

function adaptApiDesignation(d: any, idx: number): Designation {
  const isDoctor = d.name?.includes("Doctor") || d.name?.includes("Consultant") || d.name?.includes("Physician") || d.name?.includes("Cardiologist");
  return {
    id: `des-${idx + 1}`,
    name: d.name,
    department: "Clinical Operations",
    type: isDoctor ? "Doctor" : "Staff",
    createdDate: "10 Jan 2026",
    status: "Active",
  };
}

function DesignationPage() {
  const { data: apiDesignations } = useQuery<any[]>({
    queryKey: ["clinic-designations"],
    queryFn: () => apiClient.get<any[]>("/clinic/hrm/designation"),
  });

  const [designations, setDesignations] = useState<Designation[]>(INITIAL_DESIGNATIONS);

  useEffect(() => {
    if (apiDesignations && apiDesignations.length > 0) {
      setDesignations(apiDesignations.map(adaptApiDesignation));
    }
  }, [apiDesignations]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDesig, setSelectedDesig] = useState<Designation | null>(null);

  // Handle Add Designation
  const handleAddDesignation = (data: DesignationFormData) => {
    const formattedDate = data.createdDate
      ? format(data.createdDate, "dd MMM yyyy")
      : format(new Date(), "dd MMM yyyy");

    const newDesig: Designation = {
      id: `des-${Date.now()}`,
      name: data.name,
      department: data.department,
      type: data.type,
      createdDate: formattedDate,
      status: data.status,
      description: data.description,
    };

    setDesignations((prev) => [newDesig, ...prev]);
  };

  // Handle Edit Designation
  const handleSaveDesignation = (updated: Designation) => {
    setDesignations((prev) =>
      prev.map((d) => (d.id === updated.id ? updated : d))
    );
  };

  // Handle Delete Designation
  const handleDeleteDesignation = () => {
    if (!selectedDesig) return;
    setDesignations((prev) => prev.filter((d) => d.id !== selectedDesig.id));
    setIsDeleteOpen(false);
    setSelectedDesig(null);
  };

  const handleTriggerEdit = (desig: Designation) => {
    setSelectedDesig(desig);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (desig: Designation) => {
    setSelectedDesig(desig);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "HRM", path: "#" },
          { title: "Designation" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add New Designation
          </Button>
        }
      />

      {/* Designations TanStack Data Table */}
      <DesignationsTableView
        designations={designations}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Add Designation Modal */}
      <AddDesignationModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddDesignation}
      />

      {/* Edit Designation Modal */}
      <EditDesignationModal
        isOpen={isEditOpen}
        designation={selectedDesig}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedDesig(null);
        }}
        onSave={handleSaveDesignation}
      />

      {/* Delete Designation Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Designation"
        description={
          selectedDesig
            ? `Are you sure you want to delete the "${selectedDesig.name}" designation?`
            : "Are you sure you want to delete this designation?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedDesig(null);
        }}
        onConfirm={handleDeleteDesignation}
      />
    </div>
  );
}

export default DesignationPage;
