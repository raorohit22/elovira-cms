/**
 * @fileoverview Healthcare Masters — Designations management route (`/masters/healthcare/designations`).
 * @module routes/masters/healthcare/designations
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { DesignationsTableView } from "@/features/hrm/designation/components/DesignationsTableView";
import { AddDesignationModal } from "@/features/hrm/designation/components/AddDesignationModal";
import { EditDesignationModal } from "@/features/hrm/designation/components/EditDesignationModal";
import type { Designation, DesignationFormData } from "@/features/hrm/designation/types/designation";
import {
  useClinicDesignations,
  useDesignationMutations,
  type ApiDesignationRow,
} from "@/lib/hooks/use-hrm";

function adaptApiDesignation(d: ApiDesignationRow): Designation {
  return {
    id: d.id,
    name: d.name,
    department: d.department || "Clinical Operations",
    type: d.staff_type === "Doctor" ? "Doctor" : "Staff",
    createdDate: d.created_at ? format(new Date(d.created_at), "dd MMM yyyy") : "—",
    status: d.status === "Inactive" ? "Inactive" : "Active",
    description: d.description || undefined,
  };
}

export default function DesignationsMasterPage() {
  const { data: apiDesignations = [] } = useClinicDesignations();
  const { create, update, remove } = useDesignationMutations();
  const designations = useMemo(() => apiDesignations.map(adaptApiDesignation), [apiDesignations]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDesig, setSelectedDesig] = useState<Designation | null>(null);

  const handleAddDesignation = async (data: DesignationFormData) => {
    try {
      await create.mutateAsync({
        name: data.name,
        department: data.department,
        type: data.type,
        description: data.description,
        status: data.status,
      });
      toast.success("Designation created");
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to create designation");
    }
  };

  const handleSaveDesignation = async (updated: Designation) => {
    try {
      await update.mutateAsync({
        id: updated.id,
        name: updated.name,
        department: updated.department,
        type: updated.type,
        description: updated.description,
        status: updated.status,
      });
      toast.success("Designation updated");
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to update designation");
    }
  };

  const handleDeleteDesignation = async () => {
    if (!selectedDesig) return;
    try {
      await remove.mutateAsync(selectedDesig.id);
      toast.success("Designation deleted");
      setIsDeleteOpen(false);
      setSelectedDesig(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Cannot delete designation");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Designations"
        breadcrumb={[
          { title: "Masters", path: "/masters" },
          { title: "Healthcare Masters" },
          { title: "Designations" },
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

      <DesignationsTableView
        designations={designations}
        onEdit={(desig) => {
          setSelectedDesig(desig);
          setIsEditOpen(true);
        }}
        onDelete={(desig) => {
          setSelectedDesig(desig);
          setIsDeleteOpen(true);
        }}
      />

      <AddDesignationModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddDesignation} />
      <EditDesignationModal
        isOpen={isEditOpen}
        designation={selectedDesig}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedDesig(null);
        }}
        onSave={handleSaveDesignation}
      />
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
