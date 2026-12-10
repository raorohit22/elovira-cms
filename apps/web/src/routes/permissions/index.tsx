/**
 * @file index.tsx
 * @description Administration - Permissions matrix route wired cleanly to PostgreSQL `/iam/roles/:role/matrix`.
 *
 * @module routes/permissions/index
 */

import { useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth";
import { useRoles } from "@/lib/hooks/use-users";
import { PermissionsHeader } from "@/features/administration/roles-permissions/components/PermissionsHeader";
import { PermissionSectionCard } from "@/features/administration/roles-permissions/components/PermissionSectionCard";
import type {
  PermissionSectionGroup,
  PermissionAction,
} from "@/features/administration/roles-permissions/types/permission";

export default function PermissionsPage() {
  const [searchParams] = useSearchParams();
  const qc = useQueryClient();
  const { data: roles = [] } = useRoles();
  const initialRole = searchParams.get("role") ?? "";
  const [currentRole, setCurrentRole] = useState<string>(initialRole || "Admin");

  useEffect(() => {
    if (!initialRole && roles.length > 0 && !roles.some((r) => r.name === currentRole)) {
      setCurrentRole(roles[0].name);
    }
  }, [initialRole, roles, currentRole]);

  const { data: apiMatrix = [], isLoading } = useQuery<PermissionSectionGroup[]>({
    queryKey: ["iam", "roles", currentRole, "matrix"],
    queryFn: () => apiClient.get<PermissionSectionGroup[]>(`/iam/roles/${encodeURIComponent(currentRole)}/matrix`),
    enabled: !!currentRole,
    staleTime: 60_000,
  });

  const [rolePermissions, setRolePermissions] = useState<Record<string, PermissionSectionGroup[]>>({});
  const [isSaved, setIsSaved] = useState(false);

  const currentSections = rolePermissions[currentRole] ?? apiMatrix;

  const updateSections = (updater: (prev: PermissionSectionGroup[]) => PermissionSectionGroup[]) => {
    setRolePermissions((prevMap) => ({
      ...prevMap,
      [currentRole]: updater(prevMap[currentRole] ?? apiMatrix),
    }));
    setIsSaved(false);
  };

  const handleToggleAction = (sectionId: string, moduleId: string, action: PermissionAction, value: boolean) => {
    updateSections((prev) =>
      prev.map((section) =>
        section.id !== sectionId
          ? section
          : {
              ...section,
              modules: section.modules.map((m) => (m.id === moduleId ? { ...m, [action]: value } : m)),
            },
      ),
    );
  };

  const handleToggleRowAllowAll = (sectionId: string, moduleId: string, value: boolean) => {
    updateSections((prev) =>
      prev.map((section) =>
        section.id !== sectionId
          ? section
          : {
              ...section,
              modules: section.modules.map((m) =>
                m.id === moduleId ? { ...m, create: value, edit: value, delete: value, view: value } : m,
              ),
            },
      ),
    );
  };

  const handleToggleSectionAllowAll = (sectionId: string, value: boolean) => {
    updateSections((prev) =>
      prev.map((section) =>
        section.id !== sectionId
          ? section
          : {
              ...section,
              modules: section.modules.map((m) => ({
                ...m,
                create: value,
                edit: value,
                delete: value,
                view: value,
              })),
            },
      ),
    );
  };

  const handleRoleChange = (newRole: string) => {
    setCurrentRole(newRole);
    setIsSaved(false);
  };

  const handleSave = async () => {
    try {
      await apiClient.put(`/iam/roles/${encodeURIComponent(currentRole)}/matrix`, {
        sections: currentSections,
      });
      qc.invalidateQueries({ queryKey: ["iam"] });
      void useAuthStore.getState().checkAuth();
      setIsSaved(true);
      toast.success(`Saved permissions for ${currentRole}`);
      setTimeout(() => setIsSaved(false), 2500);
    } catch {
      toast.error("Failed to persist permissions matrix");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PermissionsHeader currentRole={currentRole} onRoleChange={handleRoleChange} onSave={handleSave} isSaved={isSaved} />

      <div className="space-y-4 pt-1">
        {currentSections.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground border rounded-xs">
            {isLoading ? "Loading permissions matrix..." : "No role permissions configured."}
          </div>
        ) : (
          currentSections.map((section) => (
            <PermissionSectionCard
              key={section.id}
              section={section}
              onToggleAction={handleToggleAction}
              onToggleRowAllowAll={handleToggleRowAllowAll}
              onToggleSectionAllowAll={handleToggleSectionAllowAll}
            />
          ))
        )}
      </div>
    </div>
  );
}
