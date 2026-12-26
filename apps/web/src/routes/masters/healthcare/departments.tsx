/**
 * @fileoverview Healthcare Masters — Departments management route (`/masters/healthcare/departments`).
 * @module routes/masters/healthcare/departments
 */

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { DepartmentsTableView } from "@/features/hrm/departments/components/DepartmentsTableView";
import { AddDepartmentModal } from "@/features/hrm/departments/components/AddDepartmentModal";
import { EditDepartmentModal } from "@/features/hrm/departments/components/EditDepartmentModal";
import type { Department, DepartmentFormData } from "@/features/hrm/departments/types/department";
import {
  useClinicDepartmentsList,
  useDepartmentMutations,
  type ApiDepartmentRow,
} from "@/lib/hooks/use-hrm";

function adaptApiDepartment(d: ApiDepartmentRow): Department {
  return {
    id: d.id,
    name: d.department_name,
    createdDate: d.created_at ? format(new Date(d.created_at), "dd MMM yyyy") : "—",
    doctorCount: Number(d.employee_count ?? 0),
    status: d.status === "Inactive" ? "Inactive" : "Active",
    description: d.description || `${d.department_name} clinical department`,
  };
}

export default function DepartmentsMasterPage() {
  const { data: apiDepartments = [] } = useClinicDepartmentsList();
  const { create, update, remove } = useDepartmentMutations();
  const departments = useMemo(() => apiDepartments.map(adaptApiDepartment), [apiDepartments]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  const handleAddDepartment = async (data: DepartmentFormData) => {
    try {
      await create.mutateAsync({
        name: data.name,
        description: data.description,
        status: data.status,
      });
      toast.success("Department created");
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to create department");
    }
  };

  const handleSaveDepartment = async (updated: Department) => {
    try {
      await update.mutateAsync({
        id: updated.id,
        name: updated.name,
        description: updated.description,
        status: updated.status,
      });
      toast.success("Department updated");
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Failed to update department");
    }
  };

  const handleDeleteDepartment = async () => {
    if (!selectedDept) return;
    try {
      await remove.mutateAsync(selectedDept.id);
      toast.success("Department deleted");
      setIsDeleteOpen(false);
      setSelectedDept(null);
    } catch (err) {
      toast.error((err as { message?: string })?.message || "Cannot delete department");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Departments"
        breadcrumb={[
          { title: "Masters", path: "/masters" },
          { title: "Healthcare Masters" },
          { title: "Departments" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add New Department
          </Button>
        }
      />

      <DepartmentsTableView
        departments={departments}
        onEdit={(dept) => {
          setSelectedDept(dept);
          setIsEditOpen(true);
        }}
        onDelete={(dept) => {
          setSelectedDept(dept);
          setIsDeleteOpen(true);
        }}
      />

      <AddDepartmentModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddDepartment} />
      <EditDepartmentModal
        isOpen={isEditOpen}
        department={selectedDept}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedDept(null);
        }}
        onSave={handleSaveDepartment}
      />
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Department"
        description={
          selectedDept
            ? `Are you sure you want to delete the ${selectedDept.name} department?`
            : "Are you sure you want to delete this department?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedDept(null);
        }}
        onConfirm={handleDeleteDepartment}
      />
    </div>
  );
}
