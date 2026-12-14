/**
 * @file index.tsx
 * @description Domain-grouped Permission & Data Scope Matrix keyed by roleId with Inheritance Badges & Field Security.
 *
 * @module routes/permissions
 */

import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@elovira/ui";
import { AlertTriangle, Search } from "lucide-react";
import {
  type CatalogPermissionSpec,
  type DataScope,
  useExtendedRoles,
  usePermissionCatalog,
  useUpdateRoleScopes,
} from "@/lib/hooks/use-enterprise-iam";
import { usePatchRole } from "@/lib/hooks/use-users";
import { PermissionsHeader } from "@/features/administration/roles-permissions/components/PermissionsHeader";
import { CatalogMatrixCard } from "@/features/administration/roles-permissions/components/CatalogMatrixCard";
import { FieldPermissionsDrawer } from "@/features/administration/roles-permissions/components/FieldPermissionsDrawer";

export default function RolePermissionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: roles = [], isLoading: rolesLoading } = useExtendedRoles();
  const { data: catalog = [], isLoading: catLoading } = usePermissionCatalog();
  const patchRole = usePatchRole();
  const updateScopes = useUpdateRoleScopes();

  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [draftState, setDraftState] = useState<{
    roleId: string;
    perms: Set<string>;
    scopes: Record<string, DataScope>;
  } | null>(null);
  const [search, setSearch] = useState("");
  const [sensitivityFilter, setSensitivityFilter] = useState("ALL");
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [fieldDrawerOpen, setFieldDrawerOpen] = useState(false);

  const selectedRole = useMemo(() => {
    const paramId = searchParams.get("roleId");
    const paramName = searchParams.get("role");
    return (
      roles.find((r) => r.id === (selectedRoleId || paramId)) ||
      roles.find((r) => paramName && r.name.toLowerCase() === paramName.toLowerCase()) ||
      roles[0] ||
      null
    );
  }, [roles, selectedRoleId, searchParams]);

  const draftPerms = useMemo(
    () =>
      draftState && selectedRole && draftState.roleId === selectedRole.id
        ? draftState.perms
        : new Set(selectedRole?.permissions || []),
    [draftState, selectedRole],
  );

  const draftScopes = useMemo(
    () =>
      draftState && selectedRole && draftState.roleId === selectedRole.id
        ? draftState.scopes
        : { ...(selectedRole?.permissionScopes || {}) },
    [draftState, selectedRole],
  );

  const inheritedMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!selectedRole) return map;
    for (const edge of selectedRole.inheritedParents || []) {
      const parent = roles.find((r) => r.id === edge.parentRoleId);
      if (!parent) continue;
      for (const perm of parent.permissions) {
        if (edge.inheritMode === "SELECTED" && !edge.includedPermissions.includes(perm)) continue;
        if (edge.excludedPermissions.includes(perm)) continue;
        map.set(perm, edge.parentRoleName || parent.name);
      }
    }
    return map;
  }, [selectedRole, roles]);

  const groupedByDomain = useMemo(() => {
    const query = search.trim().toLowerCase();
    const groups = new Map<string, CatalogPermissionSpec[]>();
    for (const item of catalog) {
      if (sensitivityFilter !== "ALL" && item.sensitivity !== sensitivityFilter) continue;
      if (
        query &&
        !item.key.toLowerCase().includes(query) &&
        !item.module.toLowerCase().includes(query) &&
        !item.description.toLowerCase().includes(query)
      ) {
        continue;
      }
      const list = groups.get(item.domain) || [];
      list.push(item);
      groups.set(item.domain, list);
    }
    return Array.from(groups.entries());
  }, [catalog, search, sensitivityFilter]);

  const isReadOnly = Boolean(selectedRole && (selectedRole.id === "role_superadmin" || selectedRole.permissions.includes("*")));

  const handleToggle = (key: string, checked: boolean) => {
    if (!selectedRole) return;
    const next = new Set(draftPerms);
    const spec = catalog.find((c) => c.key === key);
    if (checked) {
      next.add(key);
    } else {
      next.delete(key);
      if (spec?.legacyKey) next.delete(spec.legacyKey);
    }
    setDraftState({ roleId: selectedRole.id, perms: next, scopes: draftScopes });
    setIsSaved(false);
  };

  const handleToggleBulk = (keys: string[], checked: boolean) => {
    if (!selectedRole) return;
    const next = new Set(draftPerms);
    for (const key of keys) {
      const spec = catalog.find((c) => c.key === key);
      if (checked) next.add(key);
      else {
        next.delete(key);
        if (spec?.legacyKey) next.delete(spec.legacyKey);
      }
    }
    setDraftState({ roleId: selectedRole.id, perms: next, scopes: draftScopes });
    setIsSaved(false);
  };

  const handleSave = async () => {
    if (!selectedRole || isReadOnly) return;
    setSaveError("");
    try {
      await patchRole.mutateAsync({
        id: selectedRole.id,
        payload: { permissions: Array.from(draftPerms) },
      });
      if (Object.keys(draftScopes).length > 0) {
        await updateScopes.mutateAsync({ roleId: selectedRole.id, scopes: draftScopes });
      }
      setIsSaved(true);
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "Failed to save permissions";
      setSaveError(msg);
    }
  };

  return (
    <div className="flex flex-col flex-1 w-full bg-slate-50/40 dark:bg-slate-950/20 min-h-full">
      <div className="px-4 md:px-6 pt-4 pb-6 space-y-4 max-w-[1600px] mx-auto w-full">
        <PermissionsHeader
          roles={roles}
          selectedRole={selectedRole}
          onSelectRole={(id) => {
            setSelectedRoleId(id);
            setSearchParams({ roleId: id });
            setDraftState(null);
            setIsSaved(false);
            setSaveError("");
          }}
          onSave={handleSave}
          onOpenFieldSecurity={() => setFieldDrawerOpen(true)}
          isSaving={patchRole.isPending || updateScopes.isPending}
          isSaved={isSaved}
          readOnly={isReadOnly}
        />

        {saveError && (
          <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xs">
            {saveError}
          </div>
        )}

        {isReadOnly && selectedRole && (
          <div className="flex items-center gap-2 p-3 text-xs bg-amber-50 border border-amber-200 text-amber-800 rounded-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>{selectedRole.name}</strong> holds platform wildcard access (`*`) and is read-only to prevent lockout.
            </span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <Input
              className="pl-8 h-9 text-xs rounded-xs bg-white dark:bg-slate-900"
              placeholder="Search permissions, domains, or workflows..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={sensitivityFilter} onValueChange={setSensitivityFilter}>
            <SelectTrigger className="h-9 w-52 text-xs rounded-xs bg-white dark:bg-slate-900">
              <SelectValue placeholder="Sensitivity Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL" className="text-xs">All Sensitivity Levels</SelectItem>
              <SelectItem value="CLINICAL_PHI" className="text-xs">Clinical PHI Only</SelectItem>
              <SelectItem value="FINANCIAL" className="text-xs">Financial &amp; Billing</SelectItem>
              <SelectItem value="RESTRICTED_IAM" className="text-xs">Restricted IAM &amp; Security</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {rolesLoading || catLoading ? (
          <p className="text-xs text-slate-500 py-8 text-center">Loading structured permission catalog...</p>
        ) : (
          groupedByDomain.map(([domain, items]) => (
            <CatalogMatrixCard
              key={domain}
              domain={domain}
              items={items}
              directGranted={draftPerms}
              inheritedMap={inheritedMap}
              scopes={draftScopes}
              readOnly={isReadOnly}
              onTogglePermission={handleToggle}
              onToggleBulk={handleToggleBulk}
              onScopeChange={(key, scope) => {
                if (!selectedRole) return;
                setDraftState({
                  roleId: selectedRole.id,
                  perms: draftPerms,
                  scopes: { ...draftScopes, [key]: scope },
                });
                setIsSaved(false);
              }}
            />
          ))
        )}
      </div>

      {selectedRole && (
        <FieldPermissionsDrawer
          open={fieldDrawerOpen}
          onOpenChange={setFieldDrawerOpen}
          roleId={selectedRole.id}
          roleName={selectedRole.name}
        />
      )}
    </div>
  );
}
