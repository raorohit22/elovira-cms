/**
 * @fileoverview Healthcare Masters — Medical Specialties management route (`/masters/healthcare/specialties`).
 * @module routes/masters/healthcare/specialties
 */

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { SpecializationTableView } from "@/features/specializations/components/SpecializationTableView";
import { AddSpecializationModal } from "@/features/specializations/components/AddSpecializationModal";
import { EditSpecializationModal } from "@/features/specializations/components/EditSpecializationModal";
import type { Specialization, SpecializationFormData } from "@/features/specializations/types/specialization";

const KEY = ["clinic-specializations"] as const;

function adaptApiSpecialization(s: Record<string, unknown>): Specialization {
  return {
    id: String(s.id),
    name: String(s.name ?? "Specialty"),
    description: String(s.description || `Specialized ${String(s.name ?? "")} outpatient care consultations.`),
    image: String(s.image ?? ""),
    createdDate: s.createdAt
      ? new Date(String(s.createdAt)).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      : "--",
    doctorCount: Number(s.doctorCount ?? s.doctor_count ?? 0),
    status: String(s.status ?? "Active") as Specialization["status"],
  };
}

export default function SpecialtiesMasterPage() {
  const qc = useQueryClient();
  const { data: apiSpecializations = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: KEY,
    queryFn: () => apiClient.get<Record<string, unknown>[]>("/clinic/specializations"),
  });

  const specializations = useMemo(
    () => apiSpecializations.map(adaptApiSpecialization),
    [apiSpecializations],
  );

  const createMutation = useMutation({
    mutationFn: (formData: SpecializationFormData) =>
      apiClient.post("/clinic/specializations", {
        name: formData.name,
        description: formData.description,
        image: formData.image,
        status: formData.status || "Active",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Specialization created");
    },
    onError: (err) => toast.error((err as { message?: string })?.message || "Failed to create specialization"),
  });

  const updateMutation = useMutation({
    mutationFn: (updated: Specialization) =>
      apiClient.patch(`/clinic/specializations/${updated.id}`, {
        name: updated.name,
        description: updated.description,
        image: updated.image,
        status: updated.status,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Specialization updated");
    },
    onError: (err) => toast.error((err as { message?: string })?.message || "Failed to update specialization"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/specializations/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Specialization removed");
    },
    onError: (err) => toast.error((err as { message?: string })?.message || "Cannot delete specialization"),
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSpecialization, setSelectedSpecialization] = useState<Specialization | null>(null);

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Medical Specialties"
        breadcrumb={[
          { title: "Masters", path: "/masters" },
          { title: "Healthcare Masters" },
          { title: "Medical Specialties" },
        ]}
        actions={
          <Button size="sm" onClick={() => setIsAddModalOpen(true)} className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium">
            <Plus className="w-4 h-4 mr-1.5" /> New Specialization
          </Button>
        }
      />

      <SpecializationTableView
        specializations={specializations}
        onEdit={(spec) => { setSelectedSpecialization(spec); setIsEditModalOpen(true); }}
        onDelete={(spec) => { setSelectedSpecialization(spec); setIsDeleteModalOpen(true); }}
      />

      <AddSpecializationModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdd={(d) => createMutation.mutate(d)} />
      <EditSpecializationModal
        isOpen={isEditModalOpen}
        specialization={selectedSpecialization}
        onClose={() => { setIsEditModalOpen(false); setSelectedSpecialization(null); }}
        onSave={(s) => { updateMutation.mutate(s); setSelectedSpecialization(null); }}
      />
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setSelectedSpecialization(null); }}
        onConfirm={() => {
          if (selectedSpecialization) {
            deleteMutation.mutate(selectedSpecialization.id);
            setIsDeleteModalOpen(false);
            setSelectedSpecialization(null);
          }
        }}
        title="Delete Confirmation"
        description="Are you sure you want to delete this specialization?"
      />
    </div>
  );
}
