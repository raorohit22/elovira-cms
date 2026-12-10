/**
 * @file PlatformSuperAdminBanner.tsx
 * @description Platform-level multi-tenant administration overview banner rendered exclusively
 * for authenticated `SuperAdmin` accounts (`isSuperAdmin === true`).
 *
 * @module features/dashboard/components/PlatformSuperAdminBanner
 */

import { Link } from "react-router";
import { Building2, Database, Shield, Users } from "lucide-react";
import { Badge, Card, CardContent } from "@elovira/ui";
import { useRoles, useUsers } from "@/lib/hooks/use-users";

/**
 * Organization control bar summarizing active accounts, roles, and administration entrypoints
 * for the default Organization Administrator.
 */
export function PlatformSuperAdminBanner() {
  const { data: usersPage } = useUsers(1, 5);
  const { data: rolesList = [] } = useRoles();
  const totalUsers = usersPage?.total ?? 0;

  return (
    <Card className="rounded-sm border-primary/25 bg-primary/5 dark:bg-primary/10 shadow-xs">
      <CardContent className="p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="text-[11px] font-semibold rounded-xs bg-primary text-white">
              Organization Control Center
            </Badge>
            <span className="text-xs text-slate-600 dark:text-slate-300">
              Full organization access enabled — manage users, custom roles & module permissions
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-700 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Users className="w-3.5 h-3.5 text-primary" />
              {totalUsers.toLocaleString()} Organization User Accounts
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Shield className="w-3.5 h-3.5 text-primary" />
              {rolesList.length} Configured Access Roles
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/users"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-primary/50"
          >
            <Users className="w-3.5 h-3.5 text-primary" />
            Users & Access
          </Link>
          <Link
            to="/roles-and-permissions"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-primary/50"
          >
            <Shield className="w-3.5 h-3.5 text-primary" />
            Roles & Permissions
          </Link>
          <Link
            to="/organization-settings"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-primary/50"
          >
            <Building2 className="w-3.5 h-3.5 text-primary" />
            Organization Config
          </Link>
          <Link
            to="/system-backup-settings"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:border-primary/50"
          >
            <Database className="w-3.5 h-3.5 text-primary" />
            System Backups
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
