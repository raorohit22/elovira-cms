/**
 * @file MemberDashboardView.tsx
 * @description Self-service workspace overview for authenticated `role_member` users.
 * Displays strictly personal account details, active roles, notification inbox, and
 * self-service profile shortcuts without exposing clinical or organization telemetry.
 *
 * @module features/dashboard/components/MemberDashboardView
 */

import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@elovira/ui";
import { AnimatedIcon } from "@elovira/ui/icons";
import { useMyProfile } from "@/lib/hooks/use-iam-profile";
import { useInboxNotifications } from "@/lib/hooks/use-notifications-live";
import { apiClient } from "@/lib/api-client";
import { usePermissions } from "@/hooks/use-permissions";
import { hasPermission } from "@/lib/permissions";
import { getDisplayRoleNames } from "@/lib/role-display";
import { NAVIGATION_REGISTRY, flattenNavigationItems } from "@/config/navigation";
import { filterNavigationSections } from "@/lib/navigation-filter";

interface TenantSummary {
  id: string;
  name: string;
  slug?: string;
}

function normalizeTenants(raw: unknown): TenantSummary[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && "data" in raw && Array.isArray((raw as { data: unknown }).data)
      ? (raw as { data: unknown[] }).data
      : [];

  return list
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      id: String(item.id ?? ""),
      name: String(item.name ?? "Organization"),
      slug: item.slug ? String(item.slug) : undefined,
    }))
    .filter((item) => Boolean(item.id));
}

const SELF_SERVICE_PATHS = new Set([
  "/",
  "/profile",
  "/profile-settings",
  "/security-settings",
  "/notifications-settings",
]);

/**
 * Self-service and custom-role workspace rendered on `/` when a user has no specialized clinic dashboard.
 */
export function MemberDashboardView() {
  const { user, roles, permissions } = usePermissions();
  const { data: profile } = useMyProfile();
  const { data: inbox = [] } = useInboxNotifications();
  const { data: tenantList = [] } = useQuery<TenantSummary[]>({
    queryKey: ["member", "tenants"],
    queryFn: async () => normalizeTenants(await apiClient.get<unknown>("/tenants")),
    enabled: Boolean(user && hasPermission("tenancy:read", user)),
    staleTime: 60_000,
  });

  const displayName = profile?.fullName || user?.fullName || user?.email || "Member";
  const displayRoles = getDisplayRoleNames(profile ?? user);
  const unreadCount = inbox.filter((n) => !n.isRead).length;
  const authorizedModules = flattenNavigationItems(
    filterNavigationSections(NAVIGATION_REGISTRY, {
      roles,
      permissions,
      isSuperAdmin: user?.isSuperAdmin,
    }),
  ).filter((item) => Boolean(item.path) && !SELF_SERVICE_PATHS.has(item.path as string));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Member Workspace"
        breadcrumb={[{ title: "Workspace", path: "/" }, { title: "Overview" }]}
        actions={
          <Button asChild size="sm" className="rounded-sm">
            <Link to="/profile-settings" className="inline-flex items-center gap-1.5">
              <AnimatedIcon name="preferences" size={16} />
              Account Settings
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-icon-trigger="true" className="rounded-sm border-slate-200 dark:border-slate-800 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 flex items-center gap-2">
              <AnimatedIcon name="attendance" size={18} />
              Signed-In Identity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            <p className="text-base font-semibold text-slate-900 dark:text-white truncate">{displayName}</p>
            <p className="text-xs text-slate-500 truncate">{profile?.email || user?.email}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {displayRoles.length > 0 ? (
                displayRoles.map((roleName) => (
                  <Badge key={roleName} variant="secondary" className="text-[11px] rounded-xs">
                    {roleName}
                  </Badge>
                ))
              ) : (
                <Badge variant="secondary" className="text-[11px] rounded-xs">
                  Authenticated User
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-icon-trigger="true" className="rounded-sm border-slate-200 dark:border-slate-800 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 flex items-center gap-2">
              <AnimatedIcon name="cities" size={18} />
              Authorized Organization
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              {tenantList[0]?.name || user?.tenantId || "Active Workspace"}
            </p>
            <p className="text-xs text-slate-500">
              {tenantList.length > 0 ? `${tenantList.length} tenant membership` : "Standard workspace membership"}
            </p>
          </CardContent>
        </Card>

        <Card data-icon-trigger="true" className="rounded-sm border-slate-200 dark:border-slate-800 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 flex items-center gap-2">
              <AnimatedIcon name="notifications" size={18} />
              Personal Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{unreadCount}</p>
            <p className="text-xs text-slate-500">{inbox.length} total inbox messages</p>
          </CardContent>
        </Card>
      </div>

      {authorizedModules.length > 0 && (
        <Card className="rounded-sm border-slate-200 dark:border-slate-800 shadow-xs">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">
              Authorized Module Access ({authorizedModules.length})
            </CardTitle>
            <Badge variant="outline" className="text-[11px] rounded-xs">
              Role-Based Access
            </Badge>
          </CardHeader>
          <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {authorizedModules.slice(0, 12).map((item) => (
              <Link
                key={item.id}
                to={item.path || "/"}
                className="flex items-center justify-between p-3 rounded-sm border border-slate-200 dark:border-slate-800 hover:border-primary/40 transition-colors"
              >
                <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                  {item.title}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="rounded-sm border-slate-200 dark:border-slate-800 shadow-xs">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-sm font-semibold">Self-Service Account Tools</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/profile"
              className="flex items-center justify-between p-3 rounded-sm border border-slate-200 dark:border-slate-800 hover:border-primary/40 transition-colors"
            >
              <span className="flex items-center gap-2 text-xs font-medium">
                <AnimatedIcon name="attendance" size={18} /> My Profile
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              to="/profile-settings"
              className="flex items-center justify-between p-3 rounded-sm border border-slate-200 dark:border-slate-800 hover:border-primary/40 transition-colors"
            >
              <span className="flex items-center gap-2 text-xs font-medium">
                <AnimatedIcon name="users" size={18} /> Profile Settings
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              to="/security-settings"
              className="flex items-center justify-between p-3 rounded-sm border border-slate-200 dark:border-slate-800 hover:border-primary/40 transition-colors"
            >
              <span className="flex items-center gap-2 text-xs font-medium">
                <AnimatedIcon name="security" size={18} /> Security & Sessions
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              to="/notifications-settings"
              className="flex items-center justify-between p-3 rounded-sm border border-slate-200 dark:border-slate-800 hover:border-primary/40 transition-colors"
            >
              <span className="flex items-center gap-2 text-xs font-medium">
                <AnimatedIcon name="notifications" size={18} /> Alert Preferences
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
          </CardContent>
        </Card>

        <Card className="rounded-sm border-slate-200 dark:border-slate-800 shadow-xs">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-sm font-semibold">Recent Inbox Activity</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {inbox.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No recent notifications in your inbox.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {inbox.slice(0, 5).map((item) => (
                  <li key={item.id} className="py-2.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{item.title}</p>
                      <p className="text-xs text-slate-500 truncate">{item.body}</p>
                    </div>
                    {!item.isRead && (
                      <Badge variant="default" className="text-[10px] shrink-0">New</Badge>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
