/**
 * @file PermissionsHeader.tsx
 * @description Top header bar for Enterprise Permission & Scope Matrix keyed cleanly by roleId.
 *
 * @module features/administration/roles-permissions/components/PermissionsHeader
 */

import React from "react";
import { Link } from "react-router";
import { ChevronLeft, Check, Columns, Save, Shield } from "lucide-react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import type { ExtendedRole } from "@/lib/hooks/use-enterprise-iam";

export interface PermissionsHeaderProps {
  roles: ExtendedRole[];
  selectedRole: ExtendedRole | null;
  onSelectRole: (roleId: string) => void;
  onSave: () => void;
  onOpenFieldSecurity: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
  readOnly?: boolean;
}

export const PermissionsHeader: React.FC<PermissionsHeaderProps> = ({
  roles,
  selectedRole,
  onSelectRole,
  onSave,
  onOpenFieldSecurity,
  isSaving = false,
  isSaved = false,
  readOnly = false,
}) => {
  return (
    <div className="w-full space-y-3 pb-3 border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between">
        <Link
          to="/roles-and-permissions"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-primary transition-colors gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          Roles &amp; Inheritance
        </Link>
        <Link
          to="/iam/simulator"
          className="inline-flex items-center text-xs font-medium text-primary hover:underline gap-1"
        >
          <Shield className="w-3.5 h-3.5" />
          Open Access Simulator
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-0">
            Permissions &amp; Data Scopes
          </h4>
          {selectedRole?.description && (
            <p className="text-xs text-slate-500 mt-0.5">{selectedRole.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs font-normal rounded-xs shadow-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 gap-1.5"
              >
                <span className="text-slate-400">Role :</span>
                <span className="font-semibold">{selectedRole?.name || "Select Role"}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="text-xs rounded-xs max-h-72 overflow-y-auto">
              {roles.map((role) => (
                <DropdownMenuItem
                  key={role.id}
                  onClick={() => onSelectRole(role.id)}
                  className="cursor-pointer flex items-center justify-between gap-3"
                >
                  <span>{role.name}</span>
                  {selectedRole?.id === role.id && <Check className="w-3.5 h-3.5 text-primary" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenFieldSecurity}
            disabled={!selectedRole}
            className="h-8 text-xs rounded-xs shadow-xs gap-1.5"
          >
            <Columns className="w-3.5 h-3.5" />
            Field Security
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={readOnly || isSaving || !selectedRole}
            onClick={onSave}
            className="rounded-xs bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium h-8 px-3.5"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4 mr-1.5 text-emerald-200" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-1.5" />
                {isSaving ? "Saving..." : "Save Changes"}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
