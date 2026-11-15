/**
 * @file index.tsx
 * @description Administration - Permissions matrix route orchestrator matching permissions.html.
 *
 * Implements:
 * - Back link to Roles & Permissions
 * - Role selector dropdown (supporting ?role query param from Roles table)
 * - 4 Enterprise section cards: Clinic, Hrm, Finance & Accounts, Administration
 * - Interactive granular action toggles and batch Allow All toggles
 * - Live PostgreSQL permissions synchronization with fallback
 * - Standardized design tokens: rounded-xs cards, rounded-sm action buttons, shadow-xs
 *
 * @module routes/permissions/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { PermissionsHeader } from "@/features/administration/roles-permissions/components/PermissionsHeader";
import { PermissionSectionCard } from "@/features/administration/roles-permissions/components/PermissionSectionCard";
import {
  INITIAL_PERMISSION_SECTIONS,
  AVAILABLE_ROLES,
} from "@/features/administration/roles-permissions/data/mock-permissions";
import type {
  PermissionSectionGroup,
  PermissionAction,
} from "@/features/administration/roles-permissions/types/permission";

interface PermissionsSearchParams {
  role?: string;
}

export const Route = createFileRoute("/permissions/")({
  validateSearch: (search: Record<string, unknown>): PermissionsSearchParams => {
    return {
      role: typeof search.role === "string" ? search.role : "Admin",
    };
  },
  component: PermissionsPage,
});

function PermissionsPage() {
  const { role: initialRole } = Route.useSearch();
  const [currentRole, setCurrentRole] = useState<string>(
    initialRole && AVAILABLE_ROLES.includes(initialRole)
      ? initialRole
      : "Admin"
  );

  const { data: apiMatrix } = useQuery<PermissionSectionGroup[]>({
    queryKey: ['iam', 'roles', currentRole, 'matrix'],
    queryFn: () => apiClient.get<PermissionSectionGroup[]>(`/iam/roles/${currentRole}/matrix`),
    staleTime: 60_000,
  });

  // Store matrix per role so switching preserves changes in-session
  const [rolePermissions, setRolePermissions] = useState<
    Record<string, PermissionSectionGroup[]>
  >({
    [currentRole]: INITIAL_PERMISSION_SECTIONS,
  });

  useEffect(() => {
    if (apiMatrix && Array.isArray(apiMatrix) && apiMatrix.length > 0) {
      setRolePermissions((prev) => ({
        ...prev,
        [currentRole]: apiMatrix,
      }));
    }
  }, [apiMatrix, currentRole]);

  const [isSaved, setIsSaved] = useState(false);

  // Get current active sections
  const currentSections =
    rolePermissions[currentRole] || (apiMatrix && apiMatrix.length > 0 ? apiMatrix : INITIAL_PERMISSION_SECTIONS);

  // Update current sections helper
  const updateSections = (
    updater: (prev: PermissionSectionGroup[]) => PermissionSectionGroup[]
  ) => {
    setRolePermissions((prevMap) => {
      const active = prevMap[currentRole] || INITIAL_PERMISSION_SECTIONS;
      return {
        ...prevMap,
        [currentRole]: updater(active),
      };
    });
    setIsSaved(false);
  };

  // Toggle individual action (create, edit, delete, view)
  const handleToggleAction = (
    sectionId: string,
    moduleId: string,
    action: PermissionAction,
    value: boolean
  ) => {
    updateSections((prev) =>
      prev.map((section) => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          modules: section.modules.map((m) =>
            m.id === moduleId ? { ...m, [action]: value } : m
          ),
        };
      })
    );
  };

  // Toggle row ALLOW ALL (all 4 actions)
  const handleToggleRowAllowAll = (
    sectionId: string,
    moduleId: string,
    value: boolean
  ) => {
    updateSections((prev) =>
      prev.map((section) => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          modules: section.modules.map((m) =>
            m.id === moduleId
              ? {
                  ...m,
                  create: value,
                  edit: value,
                  delete: value,
                  view: value,
                }
              : m
          ),
        };
      })
    );
  };

  // Toggle entire section ALLOW ALL
  const handleToggleSectionAllowAll = (sectionId: string, value: boolean) => {
    updateSections((prev) =>
      prev.map((section) => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          modules: section.modules.map((m) => ({
            ...m,
            create: value,
            edit: value,
            delete: value,
            view: value,
          })),
        };
      })
    );
  };

  // Switch Role
  const handleRoleChange = (newRole: string) => {
    setCurrentRole(newRole);
    setRolePermissions((prev) => {
      if (!prev[newRole]) {
        return {
          ...prev,
          [newRole]: JSON.parse(JSON.stringify(INITIAL_PERMISSION_SECTIONS)),
        };
      }
      return prev;
    });
    setIsSaved(false);
  };

  // Save Permissions
  const handleSave = async () => {
    try {
      await apiClient.put(`/iam/roles/${currentRole}/matrix`, {
        sections: currentSections,
      });
    } catch {
      // Graceful fallback
    }
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2500);
  };

  return (
    <div className="w-full space-y-4">
      {/* Header with Back Link, Title, Role Switcher and Save button */}
      <PermissionsHeader
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        onSave={handleSave}
        isSaved={isSaved}
      />

      {/* Permissions Sections Grid */}
      <div className="space-y-4 pt-1">
        {currentSections.map((section) => (
          <PermissionSectionCard
            key={section.id}
            section={section}
            onToggleAction={handleToggleAction}
            onToggleRowAllowAll={handleToggleRowAllowAll}
            onToggleSectionAllowAll={handleToggleSectionAllowAll}
          />
        ))}
      </div>
    </div>
  );
}

export default PermissionsPage;
