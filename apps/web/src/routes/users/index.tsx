/**
 * @file index.tsx
 * @description Users, Staff Provisioning, Scoped Role Assignments & Access Governance Console.
 *
 * @module routes/users
 */

import { useState } from "react";
import { Link } from "react-router";
import { Button, Input } from "@elovira/ui";
import { Plus, Search, Shield } from "lucide-react";
import {
  type User,
  useCreateUser,
  useDeleteUser,
  usePatchUser,
  useRoles,
  useUsers,
} from "@/lib/hooks/use-users";
import { usePermissions } from "@/hooks/use-permissions";
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { UsersTableView } from "@/features/administration/users/components/UsersTableView";
import { AddUserModal } from "@/features/administration/users/components/AddUserModal";
import { EditUserModal } from "@/features/administration/users/components/EditUserModal";
import { UserAccessWorkbenchModal } from "@/features/administration/users/components/UserAccessWorkbenchModal";

export default function UsersPage() {
  const { user: currentUser } = usePermissions();
  const [search, setSearch] = useUrlSearchFilter("q");
  const [page, setPage] = useState(1);
  const { data: usersRes, isLoading } = useUsers(page, 20, search.trim() || undefined);
  const { data: rolesList = [] } = useRoles();
  const createUser = useCreateUser();
  const patchUser = usePatchUser();
  const deleteUser = useDeleteUser();

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [workbenchUser, setWorkbenchUser] = useState<User | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const users = usersRes?.data || [];
  const total = usersRes?.total || 0;

  const handleDelete = async (u: User) => {
    if (!window.confirm(`Deactivate and remove user "${u.fullName}" (${u.email})?`)) return;
    setErrorMsg("");
    try {
      await deleteUser.mutateAsync(u.id);
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "Unable to remove user";
      setErrorMsg(msg);
    }
  };

  return (
    <div className="flex flex-col flex-1 w-full bg-slate-50/40 dark:bg-slate-950/20 min-h-full">
      <div className="px-4 md:px-6 pt-4 pb-6 space-y-4 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-0">
              Users &amp; Scoped Access
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Provision clinic staff and manage multi-role branch assignments, explicit DENY overrides, and delegations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="h-8 text-xs gap-1.5 rounded-xs">
              <Link to="/iam/simulator"><Shield className="w-3.5 h-3.5" /> Access Simulator</Link>
            </Button>
            <PermissionGate permission="users:write">
              <Button type="button" size="sm" onClick={() => setAddOpen(true)} className="h-8 text-xs bg-primary text-white gap-1.5 rounded-xs">
                <Plus className="w-3.5 h-3.5" /> Add Staff / User
              </Button>
            </PermissionGate>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xs">{errorMsg}</div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <Input
              className="pl-8 h-9 text-xs rounded-xs bg-white dark:bg-slate-900"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <span className="text-xs text-slate-500">{total} total accounts</span>
        </div>

        {isLoading ? (
          <p className="text-xs text-slate-500 py-8 text-center">Loading organization users...</p>
        ) : (
          <UsersTableView
            users={users}
            currentUserId={currentUser?.id}
            onEdit={setEditTarget}
            onDelete={handleDelete}
            onOpenWorkbench={setWorkbenchUser}
          />
        )}

        {total > 20 && (
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-7 text-xs">
              Previous
            </Button>
            <Button type="button" variant="outline" size="sm" disabled={page * 20 >= total} onClick={() => setPage((p) => p + 1)} className="h-7 text-xs">
              Next
            </Button>
          </div>
        )}
      </div>

      <AddUserModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        rolesList={rolesList}
        isSubmitting={createUser.isPending}
        onSubmit={async (payload) => { await createUser.mutateAsync(payload); }}
      />
      <EditUserModal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        user={editTarget}
        rolesList={rolesList}
        isSubmitting={patchUser.isPending}
        onSubmit={async (userId, payload) => { await patchUser.mutateAsync({ id: userId, payload }); }}
      />
      <UserAccessWorkbenchModal
        open={Boolean(workbenchUser)}
        onOpenChange={(o) => !o && setWorkbenchUser(null)}
        user={workbenchUser}
      />
    </div>
  );
}
