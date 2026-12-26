/**
 * @fileoverview Section I (Administration & Configuration) & Section J (Reports & Analytics) Widgets
 * @module features/dashboard-command/components/sections/AdminReportsWidgets
 */

import type { UnifiedAdministrationSection, UnifiedReportsSection } from '@elovira/contracts';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@elovira/ui';
import { AnimatedIcon } from '@elovira/ui/icons';
import { Link } from 'react-router';
import { PermissionGate } from '@/components/auth/PermissionGate';
import {
  formatCategoryLabel,
  formatMachineLabel,
  formatSecurityActionLabel,
} from '@/lib/display-labels';

export function AdministrationOverviewWidget({
  data,
  isSuperAdmin,
}: {
  data?: UnifiedAdministrationSection;
  isSuperAdmin: boolean;
}) {
  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm font-bold">
            {isSuperAdmin ? 'Platform & System Administration' : 'Organization Governance & Configuration'}
          </CardTitle>
          <Badge variant="outline" className="rounded-xs text-[10px]">
            {isSuperAdmin ? 'Platform Scope' : 'Organization Scope'}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <PermissionGate permission="users:read">
            <Link to="/users" className="font-semibold text-primary hover:underline">
              Users
            </Link>
          </PermissionGate>
          <PermissionGate permission="iam:roles:read">
            <Link to="/roles-and-permissions" className="font-semibold text-primary hover:underline">
              Roles & Permissions
            </Link>
          </PermissionGate>
          <PermissionGate permission="audit:read">
            <Link to="/iam/simulator" className="font-semibold text-primary hover:underline">
              IAM Audit & Simulator
            </Link>
          </PermissionGate>
          <PermissionGate permission="settings:read">
            <Link to="/organization-settings" className="font-semibold text-primary hover:underline">
              Settings
            </Link>
          </PermissionGate>
          <PermissionGate permission="backup:read">
            <Link to="/system-backup-settings" className="font-semibold text-primary hover:underline">
              Backups
            </Link>
          </PermissionGate>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <div data-icon-trigger="true" className="rounded-xs border border-slate-200 p-3 dark:border-slate-800">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <AnimatedIcon name="users" size={18} /> Active Users
            </span>
            <p className="mt-1 text-lg font-bold">
              {(data?.activeUsers ?? 0).toLocaleString()} / {(data?.totalUsers ?? 0).toLocaleString()}
            </p>
          </div>
          <div data-icon-trigger="true" className="rounded-xs border border-slate-200 p-3 dark:border-slate-800">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <AnimatedIcon name="roles" size={18} /> Active Roles
            </span>
            <p className="mt-1 text-lg font-bold">{(data?.configuredRoles ?? 0).toLocaleString()}</p>
          </div>
          <div data-icon-trigger="true" className="rounded-xs border border-slate-200 p-3 dark:border-slate-800">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <AnimatedIcon name="branches" size={18} /> Clinic Branches
            </span>
            <p className="mt-1 text-lg font-bold">{(data?.activeBranches ?? 0).toLocaleString()}</p>
          </div>
          <div data-icon-trigger="true" className="rounded-xs border border-slate-200 p-3 dark:border-slate-800">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <AnimatedIcon name="notifications" size={18} /> Unread Alerts
            </span>
            <p className="mt-1 text-lg font-bold">{(data?.unreadNotifications ?? 0).toLocaleString()}</p>
          </div>
          <div data-icon-trigger="true" className="rounded-xs border border-slate-200 p-3 dark:border-slate-800">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <AnimatedIcon name="security" size={18} /> Failed Deliveries
            </span>
            <p className="mt-1 text-lg font-bold">{(data?.failedNotificationDeliveries ?? 0).toLocaleString()}</p>
          </div>
        </div>

        {(data?.recentAudits?.length ?? 0) > 0 && (
          <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <p className="text-xs font-semibold">
              Recent Security & IAM Audit Events ({(data?.recentAuditCount ?? 0).toLocaleString()} in 7 days)
            </p>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
              {data?.recentAudits.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between rounded-xs border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{formatSecurityActionLabel(evt.action)}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{formatMachineLabel(evt.resourceType)}</p>
                  </div>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {new Date(evt.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ReportsOverviewWidget({ data }: { data?: UnifiedReportsSection }) {
  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <CardTitle className="flex items-center gap-2 text-sm font-bold" data-icon-trigger="true">
          <AnimatedIcon name="reports" size={22} />
          Clinical & Operational Reports Overview
        </CardTitle>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link to="/appointment-report" className="font-semibold text-primary hover:underline">
            Appointment Report
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/patient-report" className="font-semibold text-primary hover:underline">
            Patient Report
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/income-report" className="font-semibold text-primary hover:underline">
            Financial Reports
          </Link>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 pt-4 lg:grid-cols-3 text-xs">
        <div className="rounded-xs border border-slate-200 p-3 dark:border-slate-800 space-y-2">
          <p className="font-semibold">Top Diagnoses (ICD-10)</p>
          {(data?.topDiagnoses?.length ?? 0) === 0 ? (
            <p className="py-4 text-center text-muted-foreground">No recorded diagnoses in range.</p>
          ) : (
            data?.topDiagnoses.map((d) => (
              <div key={`${d.icdCode}-${d.diagnosisName}`} className="flex items-center justify-between gap-2">
                <span className="truncate">{d.icdCode} · {d.diagnosisName}</span>
                <Badge variant="outline" className="rounded-xs shrink-0">{d.cases}</Badge>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xs border border-slate-200 p-3 dark:border-slate-800 space-y-2">
          <p className="font-semibold">Practitioner Utilization</p>
          {(data?.doctorUtilization?.length ?? 0) === 0 ? (
            <p className="py-4 text-center text-muted-foreground">No appointment activity in range.</p>
          ) : (
            data?.doctorUtilization.map((u) => (
              <div key={u.doctorName} className="flex items-center justify-between gap-2">
                <span className="truncate">{u.doctorName} ({u.specialty})</span>
                <Badge variant="outline" className="rounded-xs shrink-0">
                  {u.completed}/{u.bookings}
                </Badge>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xs border border-slate-200 p-3 dark:border-slate-800 space-y-2">
          <p className="font-semibold">Revenue by Billing Category</p>
          {(data?.revenueByCategory?.length ?? 0) === 0 ? (
            <p className="py-4 text-center text-muted-foreground">No billed categories in range.</p>
          ) : (
            data?.revenueByCategory.map((c) => (
              <div key={c.category} className="flex items-center justify-between gap-2">
                <span className="truncate">{formatCategoryLabel(c.category)}</span>
                <span className="font-mono font-semibold">${c.revenue.toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
