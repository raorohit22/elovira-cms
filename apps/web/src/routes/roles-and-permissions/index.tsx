/**
 * @file index.tsx
 * @description Enterprise Dynamic Roles, Cloning, Inheritance DAG, and Role Comparison workspace.
 *
 * @module routes/roles-and-permissions
 */

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@elovira/ui";
import { GitCompare, Plus, Shield } from "lucide-react";
import {
  useCreateRole,
  useDeleteRole,
  usePatchRole,
} from "@/lib/hooks/use-users";
import {
  type ExtendedRole,
  type RoleInheritanceSpec,
  useCloneRole,
  useConfigureRoleInheritance,
  useExtendedRoles,
  useToggleRoleStatus,
} from "@/lib/hooks/use-enterprise-iam";
import { PermissionGate } from "@/components/auth/PermissionGate";
import type { RoleFormData, RoleItem } from "@/features/administration/roles-permissions/types/role";
import { RolesTableView } from "@/features/administration/roles-permissions/components/RolesTableView";
import { AddRoleModal } from "@/features/administration/roles-permissions/components/AddRoleModal";
import { EditRoleModal } from "@/features/administration/roles-permissions/components/EditRoleModal";
import { DeleteRoleModal } from "@/features/administration/roles-permissions/components/DeleteRoleModal";
import { CloneRoleModal } from "@/features/administration/roles-permissions/components/CloneRoleModal";
import { RoleInheritanceModal } from "@/features/administration/roles-permissions/components/RoleInheritanceModal";
import { CompareRolesModal } from "@/features/administration/roles-permissions/components/CompareRolesModal";

export default function RolesAndPermissionsPage() {
  const navigate = useNavigate();
  const { data: extendedRoles = [], isLoading } = useExtendedRoles();
  const createRole = useCreateRole();
  const patchRole = usePatchRole();
  const deleteRole = useDeleteRole();
  const cloneRole = useCloneRole();
  const toggleStatus = useToggleRoleStatus();
  const saveInheritance = useConfigureRoleInheritance();

  const [addOpen, setAddOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<RoleItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoleItem | null>(null);
  const [cloneTarget, setCloneTarget] = useState<RoleItem | null>(null);
  const [inheritTarget, setInheritTarget] = useState<ExtendedRole | null>(null);
  const [errorBanner, setErrorBanner] = useState("");

  const tableRoles: RoleItem[] = useMemo(
    () =>
      extendedRoles.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        createdOn: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "-",
        status: r.isActive ? "Active" : "Inactive",
        isSystem: r.isSystem,
        isActive: r.isActive,
        landingRoute: r.landingRoute,
        assignedUserCount: r.assignedUserCount,
        inheritedParents: r.inheritedParents,
        permissions: r.permissions,
        permissionScopes: r.permissionScopes,
      })),
    [extendedRoles],
  );

  const runAction = async (fn: () => Promise<unknown>) => {
    setErrorBanner("");
    try {
      await fn();
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "Action failed";
      setErrorBanner(msg);
    }
  };

  const handleCreate = (data: RoleFormData) =>
    runAction(() =>
      createRole.mutateAsync({
        name: data.name,
        description: data.description || "Custom organization role",
        permissions: ["iam:self:read", "iam:me:read"],
      }),
    );

  const handleSaveEdit = (id: string, data: RoleFormData) =>
    runAction(async () => {
      await patchRole.mutateAsync({ id, payload: { name: data.name, description: data.description } });
      if (data.status) {
        await toggleStatus.mutateAsync({ roleId: id, isActive: data.status === "Active" });
      }
    });

  const handleSaveInheritance = async (
    roleId: string,
    parents: Array<Omit<RoleInheritanceSpec, "roleId" | "id" | "parentRoleName">>,
  ) => {
    await saveInheritance.mutateAsync({ roleId, parents });
  };

  return (
    <div className="flex flex-col flex-1 w-full bg-slate-50/40 dark:bg-slate-950/20 min-h-full">
      <div className="px-4 md:px-6 pt-4 pb-6 space-y-4 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-0">
              Roles &amp; Access Governance
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Define dynamic clinic roles, clone role templates, and configure non-circular inheritance DAGs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setCompareOpen(true)} className="h-8 text-xs gap-1.5 rounded-xs">
              <GitCompare className="w-3.5 h-3.5" /> Compare Roles
            </Button>
            <Button asChild variant="outline" size="sm" className="h-8 text-xs gap-1.5 rounded-xs">
              <Link to="/iam/simulator"><Shield className="w-3.5 h-3.5" /> Access Simulator</Link>
            </Button>
            <PermissionGate permission="iam:roles:create">
              <Button type="button" size="sm" onClick={() => setAddOpen(true)} className="h-8 text-xs bg-primary text-white gap-1.5 rounded-xs">
                <Plus className="w-3.5 h-3.5" /> New Role
              </Button>
            </PermissionGate>
          </div>
        </div>

        {errorBanner && (
          <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xs">
            {errorBanner}
          </div>
        )}

        {isLoading ? (
          <p className="text-xs text-slate-500 py-6">Loading roles &amp; inheritance topology...</p>
        ) : (
          <RolesTableView
            roles={tableRoles}
            onEdit={setEditTarget}
            onDelete={setDeleteTarget}
            onClone={setCloneTarget}
            onConfigureInheritance={(role) => setInheritTarget(extendedRoles.find((e) => e.id === role.id) || null)}
            onToggleStatus={(role) => runAction(() => toggleStatus.mutateAsync({ roleId: role.id, isActive: role.status !== "Active" }))}
            onViewPermissions={(role) => navigate(`/permissions?roleId=${encodeURIComponent(role.id)}&role=${encodeURIComponent(role.name)}`)}
          />
        )}
      </div>

      <AddRoleModal open={addOpen} onOpenChange={setAddOpen} onAdd={handleCreate} />
      <EditRoleModal role={editTarget} open={Boolean(editTarget)} onOpenChange={(o) => !o && setEditTarget(null)} onSave={handleSaveEdit} />
      <DeleteRoleModal role={deleteTarget} open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)} onConfirm={(id) => runAction(() => deleteRole.mutateAsync(id))} />
      <CloneRoleModal
        role={cloneTarget}
        open={Boolean(cloneTarget)}
        onOpenChange={(o) => !o && setCloneTarget(null)}
        onClone={async (payload) => { await cloneRole.mutateAsync(payload); }}
      />
      <RoleInheritanceModal
        role={inheritTarget}
        allRoles={extendedRoles}
        open={Boolean(inheritTarget)}
        onOpenChange={(o) => !o && setInheritTarget(null)}
        onSave={handleSaveInheritance}
      />
      <CompareRolesModal open={compareOpen} onOpenChange={setCompareOpen} roles={extendedRoles} />
    </div>
  );
}
