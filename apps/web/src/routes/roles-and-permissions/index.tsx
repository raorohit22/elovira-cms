/**
 * @file index.tsx
 * @description Administration - Roles & Permissions route orchestrator matching roles-and-permissions.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Administration / Users / Roles & Permissions"
 * - "+ New Role" trigger button with rounded-xs and shadow-xs design tokens
 * - Interactive RolesTableView data grid with sorting, pagination, and action menus
 * - Centered Dialog modals for creating, editing, and deleting roles
 *
 * @module routes/roles-and-permissions/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { RolesTableView } from "@/features/administration/roles-permissions/components/RolesTableView";
import { AddRoleModal } from "@/features/administration/roles-permissions/components/AddRoleModal";
import { EditRoleModal } from "@/features/administration/roles-permissions/components/EditRoleModal";
import { DeleteRoleModal } from "@/features/administration/roles-permissions/components/DeleteRoleModal";
import { INITIAL_ROLES } from "@/features/administration/roles-permissions/data/mock-roles";
import { useRoles, useCreateRole, useDeleteRole } from "@/lib/hooks/use-users";
import { apiClient } from "@/lib/api-client";
import type {
  RoleItem,
  RoleFormData,
} from "@/features/administration/roles-permissions/types/role";

export const Route = createFileRoute("/roles-and-permissions/")({
  component: RolesAndPermissionsPage,
});

/**
 * Adapts backend IAM role entity to the presentational RoleItem.
 */
function adaptApiRole(role: Record<string, unknown>): RoleItem {
  return {
    id: String(role.id ?? `role-${Math.random()}`),
    name: String(role.name ?? "Role"),
    createdOn: role.createdAt
      ? new Date(String(role.createdAt)).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "01 Jan 2026",
    status: (role.isActive === false ? "Inactive" : "Active") as "Active" | "Inactive",
  };
}

function RolesAndPermissionsPage() {
  const navigate = useNavigate();
  const { data: apiRoles } = useRoles();
  const createRoleMutation = useCreateRole();
  const deleteRoleMutation = useDeleteRole();

  const [localRoles, setLocalRoles] = useState<RoleItem[] | null>(null);

  const roles = useMemo<RoleItem[]>(() => {
    if (localRoles !== null) return localRoles;
    if (Array.isArray(apiRoles) && apiRoles.length > 0) {
      return apiRoles.map((r) => adaptApiRole(r as unknown as Record<string, unknown>));
    }
    return INITIAL_ROLES;
  }, [apiRoles, localRoles]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleItem | null>(null);

  // Handle Add Role
  const handleAddRole = (formData: RoleFormData) => {
    createRoleMutation.mutate({
      name: formData.name,
      description: `Role for ${formData.name}`,
      permissions: ["*"],
    });

    const newRole: RoleItem = {
      id: `role-${Date.now()}`,
      name: formData.name,
      createdOn: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: formData.status || "Active",
    };
    setLocalRoles([newRole, ...roles]);
  };

  // Handle Edit Role
  const handleEditRole = (id: string, formData: RoleFormData) => {
    apiClient.patch(`/iam/roles/${id}`, { name: formData.name }).catch(() => {});
    setLocalRoles(
      roles.map((role) =>
        role.id === id
          ? {
              ...role,
              name: formData.name,
              status: formData.status || role.status,
            }
          : role
      )
    );
  };

  // Handle Delete Role
  const handleDeleteRole = (id: string) => {
    deleteRoleMutation.mutate(id);
    setLocalRoles(roles.filter((role) => role.id !== id));
  };

  return (
    <div className="w-full space-y-4">
      {/* Clean Page Header with Breadcrumbs */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Administration", path: "#" },
          { title: "Users", path: "#" },
          { title: "Roles & Permissions" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Role
          </Button>
        }
      />

      {/* Roles Data Table View */}
      <RolesTableView
        roles={roles}
        onEdit={(role) => {
          setSelectedRole(role);
          setIsEditOpen(true);
        }}
        onDelete={(role) => {
          setSelectedRole(role);
          setIsDeleteOpen(true);
        }}
        onViewPermissions={(role) => {
          navigate({
            to: "/permissions",
            search: { role: role.name },
          });
        }}
      />

      {/* Add Role Modal */}
      <AddRoleModal
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        onAdd={handleAddRole}
      />

      {/* Edit Role Modal */}
      <EditRoleModal
        role={selectedRole}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        onSave={handleEditRole}
      />

      {/* Delete Confirmation Modal */}
      <DeleteRoleModal
        role={selectedRole}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleDeleteRole}
      />
    </div>
  );
}

export default RolesAndPermissionsPage;
