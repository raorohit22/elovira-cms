/**
 * @file index.tsx
 * @description Clinic Specializations directory route component matching specializations.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumbs and "New Specialization" action button
 * - Full data table view with created dates, doctor counts, and status indicators
 * - Add Specialization modal dialog (#add_specialization)
 * - Edit Specialization modal dialog (#edit_specialization)
 * - Delete Confirmation modal dialog (#delete_specialization)
 * - Uses shared Modal primitive with smooth centered animation and elevated selects.
 *
 * @module routes/clinic/specializations/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { SpecializationTableView } from "@/features/specializations/components/SpecializationTableView";
import { AddSpecializationModal } from "@/features/specializations/components/AddSpecializationModal";
import { EditSpecializationModal } from "@/features/specializations/components/EditSpecializationModal";
import { INITIAL_SPECIALIZATIONS } from "@/features/specializations/data/mock-specializations";
import type { Specialization, SpecializationFormData } from "@/features/specializations/types/specialization";

export const Route = createFileRoute("/clinic/specializations/")({
  component: SpecializationsPage,
});

function adaptApiSpecialization(s: any, idx: number): Specialization {
  return {
    id: `spec-${idx + 1}`,
    name: s.name,
    description: `Specialized ${s.name} diagnosis and outpatient care consultations.`,
    image: "",
    createdDate: "15 Jan 2026",
    doctorCount: Number(s.doctor_count || 1),
    status: "Active",
  };
}

function SpecializationsPage() {
  const { data: apiSpecializations } = useQuery<any[]>({
    queryKey: ["clinic-specializations"],
    queryFn: () => apiClient.get<any[]>("/clinic/specializations"),
  });

  const [specializations, setSpecializations] = useState<Specialization[]>(INITIAL_SPECIALIZATIONS);

  useEffect(() => {
    if (apiSpecializations && apiSpecializations.length > 0) {
      setSpecializations(apiSpecializations.map(adaptApiSpecialization));
    }
  }, [apiSpecializations]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSpecialization, setSelectedSpecialization] = useState<Specialization | null>(null);

  // Handle Add New Specialization
  const handleAddSpecialization = (formData: SpecializationFormData) => {
    const now = new Date();
    const formattedDate = `${now.getDate()} ${now.toLocaleString("en-US", { month: "short" })} ${now.getFullYear()}`;
    const newSpec: Specialization = {
      id: `spec-${Date.now()}`,
      name: formData.name,
      description: formData.description,
      image: formData.image,
      createdDate: formattedDate,
      doctorCount: 0,
      status: formData.status || "Active",
    };

    setSpecializations((prev) => [newSpec, ...prev]);
  };

  // Open Edit Modal
  const handleOpenEdit = (specialization: Specialization) => {
    setSelectedSpecialization(specialization);
    setIsEditModalOpen(true);
  };

  // Handle Save Edit
  const handleSaveEdit = (updatedSpecialization: Specialization) => {
    setSpecializations((prev) =>
      prev.map((s) => (s.id === updatedSpecialization.id ? updatedSpecialization : s))
    );
    setSelectedSpecialization(null);
  };

  // Open Delete Modal
  const handleOpenDelete = (specialization: Specialization) => {
    setSelectedSpecialization(specialization);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (selectedSpecialization) {
      setSpecializations((prev) => prev.filter((s) => s.id !== selectedSpecialization.id));
      setIsDeleteModalOpen(false);
      setSelectedSpecialization(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "#" }, { title: "Specializations" }]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Specialization
          </Button>
        }
      />

      {/* Main Table */}
      <SpecializationTableView
        specializations={specializations}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      {/* Add Specialization Modal */}
      <AddSpecializationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddSpecialization}
      />

      {/* Edit Specialization Modal */}
      <EditSpecializationModal
        isOpen={isEditModalOpen}
        specialization={selectedSpecialization}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedSpecialization(null);
        }}
        onSave={handleSaveEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedSpecialization(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Confirmation"
        description="Are you sure want to delete?"
      />
    </div>
  );
}

export default SpecializationsPage;
