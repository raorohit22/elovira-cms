/**
 * @file index.tsx
 * @description Administration - Roles & Permissions route wired cleanly to PostgreSQL IAM endpoints.
 *
 * @module routes/roles-and-permissions/index
 */

import { useNavigate } from "react-router";
import { withSearch } from "@/router/navigation";
import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button } from "@elovira/ui";
import { RolesTableView } from "@/features/administration/roles-permissions/components/RolesTableView";
import { AddRoleModal } from "@/features/administration/roles-permissions/components/AddRoleModal";
import { EditRoleModal } from "@/features/administration/roles-permissions/components/EditRoleModal";
import { DeleteRoleModal } from "@/features/administration/roles-permissions/components/DeleteRoleModal";
import { useRoles, useCreateRole, useDeleteRole, type Role } from "@/lib/hooks/use-users";
import { apiClient } from "@/lib/api-client";
import type { RoleItem, RoleFormData } from "@/features/administration/roles-permissions/types/role";

function adaptApiRole(role: Role): RoleItem {
  return {
    id: role.id,
    name: role.name,
    createdOn: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    status: "Active",
  };
}

function RolesAndPermissionsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: apiRoles = [] } = useRoles();
  const createRoleMutation = useCreateRole();
  const deleteRoleMutation = useDeleteRole();
  const updateRoleMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      apiClient.patch(`/iam/roles/${id}`, { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roles"] }),
  });

  const roles = useMemo<RoleItem[]>(() => apiRoles.map(adaptApiRole), [apiRoles]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleItem | null>(null);

  const handleAddRole = async (formData: RoleFormData) => {
    try {
      await createRoleMutation.mutateAsync({
        name: formData.name,
        description: `Custom role for ${formData.name}`,
        permissions: [],
      });
      toast.success("Role created — click Permissions to configure module access");
    } catch {
      toast.error("Failed to create role");
    }
  };

  const handleEditRole = async (id: string, formData: RoleFormData) => {
    try {
      await updateRoleMutation.mutateAsync({ id, name: formData.name });
      toast.success("Role updated");
    } catch {
      toast.error("Failed to update role");
    }
  };

  const handleDeleteRole = async (id: string) => {
    try {
      await deleteRoleMutation.mutateAsync(id);
      toast.success("Role deleted");
    } catch {
      toast.error("Failed to delete role");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Administration", path: "#" },
          { title: "Users", path: "#" },
          { title: "Roles & Permissions" },
        ]}
        actions={
          <PermissionGate permission="iam:roles:write">
            <Button size="sm" onClick={() => setIsAddOpen(true)} className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium">
              <Plus className="w-4 h-4 mr-1.5" /> New Role
            </Button>
          </PermissionGate>
        }
      />

      <RolesTableView
        roles={roles}
        onEdit={(role) => { setSelectedRole(role); setIsEditOpen(true); }}
        onDelete={(role) => { setSelectedRole(role); setIsDeleteOpen(true); }}
        onViewPermissions={(role) => navigate(withSearch("/permissions", { role: role.name }))}
      />

      <AddRoleModal open={isAddOpen} onOpenChange={setIsAddOpen} onAdd={handleAddRole} />
      <EditRoleModal role={selectedRole} open={isEditOpen} onOpenChange={setIsEditOpen} onSave={handleEditRole} />
      <DeleteRoleModal role={selectedRole} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onConfirm={handleDeleteRole} />
    </div>
  );
}

export default RolesAndPermissionsPage;
