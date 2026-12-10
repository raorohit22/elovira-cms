/**
 * @file index.tsx
 * @description Organization Users & Role Assignment administration page (`/users`).
 *
 * Allows Organization Admins to create staff/user accounts, assign built-in or custom RBAC roles,
 * update account access status, and manage user lifecycles.
 *
 * @module routes/users/index
 */

import { useState } from "react";
import { Link } from "react-router";
import { Plus, Search, Shield } from "lucide-react";
import { toast } from "sonner";
import { Button, Input } from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useAuthStore } from "@/store/auth";
import {
  useCreateUser,
  useDeleteUser,
  usePatchUser,
  useRoles,
  useUsers,
  type CreateUserPayload,
  type UpdateUserPayload,
  type User,
} from "@/lib/hooks/use-users";
import { UsersTableView } from "@/features/administration/users/components/UsersTableView";
import { AddUserModal } from "@/features/administration/users/components/AddUserModal";
import { EditUserModal } from "@/features/administration/users/components/EditUserModal";

export default function UsersPage() {
  const currentUser = useAuthStore((state) => state.user);
  const [searchInput, setSearchInput] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const { data: usersPage, isLoading } = useUsers(1, 100, searchInput.trim() || undefined);
  const { data: rolesList = [] } = useRoles();
  const createUserMutation = useCreateUser();
  const patchUserMutation = usePatchUser();
  const deleteUserMutation = useDeleteUser();

  const users = usersPage?.data || [];

  const handleCreateUser = async (payload: CreateUserPayload) => {
    await createUserMutation.mutateAsync(payload);
    toast.success(`Created user account for ${payload.fullName}`);
  };

  const handleUpdateUser = async (userId: string, payload: UpdateUserPayload) => {
    await patchUserMutation.mutateAsync({ id: userId, payload });
    toast.success("Updated user access & role assignments");
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    try {
      await deleteUserMutation.mutateAsync(deletingUser.id);
      toast.success(`Removed access for ${deletingUser.fullName}`);
      setDeletingUser(null);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Unable to remove user";
      toast.error(msg);
    }
  };

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Users & Access"
        breadcrumb={[
          { title: "Administration", path: "/roles-and-permissions" },
          { title: "Users & Access" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <PermissionGate permission="iam:roles:read">
              <Button
                asChild
                variant="outline"
                className="h-8 px-3 text-xs font-medium rounded-xs"
              >
                <Link to="/roles-and-permissions">
                  <Shield className="w-3.5 h-3.5 mr-1.5 text-primary" />
                  Configure Roles
                </Link>
              </Button>
            </PermissionGate>
            <PermissionGate permission="users:write">
              <Button
                onClick={() => setIsAddOpen(true)}
                className="h-8 px-3.5 text-xs font-semibold rounded-xs shadow-xs bg-primary hover:bg-primary/90 text-white gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                New User
              </Button>
            </PermissionGate>
          </div>
        }
      />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            aria-label="Search users by name or email"
            placeholder="Search by name or email..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="h-8 pl-8 text-xs rounded-xs"
          />
        </div>
        <div className="text-xs text-slate-500">
          {isLoading
            ? "Loading organization accounts..."
            : `${usersPage?.total ?? users.length} total accounts • ${rolesList.length} roles configured`}
        </div>
      </div>

      <UsersTableView
        users={users}
        currentUserId={currentUser?.id}
        onEdit={(u) => setEditingUser(u)}
        onDelete={(u) => setDeletingUser(u)}
      />

      <AddUserModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleCreateUser}
        rolesList={rolesList}
        isSubmitting={createUserMutation.isPending}
      />

      <EditUserModal
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        user={editingUser}
        onSubmit={handleUpdateUser}
        rolesList={rolesList}
        isSubmitting={patchUserMutation.isPending}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
        title="Remove User Access"
        description={
          deletingUser
            ? `Are you sure you want to remove ${deletingUser.fullName} (${deletingUser.email})? Users with historical clinical audit records will be safely deactivated.`
            : ""
        }
        isLoading={deleteUserMutation.isPending}
      />
    </div>
  );
}
