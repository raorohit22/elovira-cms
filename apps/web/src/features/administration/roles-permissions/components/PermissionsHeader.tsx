/**
 * @file PermissionsHeader.tsx
 * @description Top header bar for Permissions view matching permissions.html.
 *
 * Implements:
 * - Back link to "Roles" (roles-and-permissions)
 * - Page Title "Permissions"
 * - Role selector dropdown (Admin, User, Nurse, Receptionist, etc.)
 * - Consistent Save Permissions action button with rounded-sm, shadow-xs design tokens
 *
 * @module features/administration/roles-permissions/components/PermissionsHeader
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, Check, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AVAILABLE_ROLES } from "../data/mock-permissions";

export interface PermissionsHeaderProps {
  currentRole: string;
  onRoleChange: (role: string) => void;
  onSave: () => void;
  isSaved?: boolean;
}

export const PermissionsHeader: React.FC<PermissionsHeaderProps> = ({
  currentRole,
  onRoleChange,
  onSave,
  isSaved = false,
}) => {
  return (
    <div className="w-full space-y-3 pb-3 border-b border-slate-200 dark:border-slate-800">
      {/* Back to Roles Link */}
      <div>
        <Link
          to="/roles-and-permissions"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-primary transition-colors gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          Roles
        </Link>
      </div>

      {/* Main Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-0">
            Permissions
          </h4>
        </div>

        {/* Right Actions: Role Selector Dropdown & Save Button */}
        <div className="flex items-center gap-2.5">
          {/* Role Dropdown */}
          <div className="flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 text-xs font-normal rounded-xs shadow-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 gap-1.5"
                >
                  <span className="text-slate-400">Role :</span>
                  <span className="font-semibold">{currentRole}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="text-xs rounded-xs">
                {AVAILABLE_ROLES.map((role) => (
                  <DropdownMenuItem
                    key={role}
                    onClick={() => onRoleChange(role)}
                    className="cursor-pointer flex items-center justify-between"
                  >
                    <span>{role}</span>
                    {currentRole === role && (
                      <Check className="w-3.5 h-3.5 text-primary ml-2" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Save Permissions Button */}
          <Button
            size="sm"
            onClick={onSave}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium h-8 px-3.5"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4 mr-1.5 text-emerald-200" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-1.5" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
