/**
 * @fileoverview User Identity, Current IP & Security Activity Directory View
 * @module features/security/views/UserSecurityDirectoryView
 */

import React, { useMemo, useState } from 'react';
import { Eye, Globe, ShieldAlert } from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  createColumnHelper,
  DataTable,
  DataTableColumnHeader,
  Input,
  LoadingState,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  StatusBadge,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { resolveRoleTokensToNames } from '@/lib/role-display';
import { useSecurityUsersQuery } from '../hooks/useSecurityCenter';
import { IpBlockModal } from '../components/IpBlockModal';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import { UserSecurityDrawer } from '../components/UserSecurityDrawer';
import type { UserSecurityRow } from '../types/security';
import { formatSecurityTimestamp } from '../utils/ip-validation';

const columnHelper = createColumnHelper<typeof stockFeatures, UserSecurityRow>();

export const UserSecurityDirectoryView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [blockTarget, setBlockTarget] = useState<{ ip: string; user: UserSecurityRow } | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const { data, isLoading } = useSecurityUsersQuery({
    search: search.trim() || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter,
    limit: 100,
  });

  const canBlockIp = hasAnyPermission(['security.ip.block', 'security:write']);

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor('fullName', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="User Identity" />,
          cell: ({ row }) => {
            const u = row.original;
            const initials = (u.fullName || 'U')
              .split(/\s+/)
              .map((p) => p[0] || '')
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <div className="flex items-center gap-2.5">
                <Avatar className="h-8 w-8 border border-border">
                  {u.avatarUrl ? <AvatarImage src={u.avatarUrl} alt={u.fullName} /> : null}
                  <AvatarFallback className="text-[11px] font-bold bg-primary/10 text-primary">{initials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-xs font-semibold text-foreground">{u.fullName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {u.email}
                    {u.employeeId ? ` • ${u.employeeId}` : ''}
                  </p>
                </div>
              </div>
            );
          },
          meta: { className: 'min-w-[230px]' },
        }),
        columnHelper.accessor('designation', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Role / Clinic Scope" />,
          cell: ({ row }) => {
            const u = row.original;
            return (
              <div className="space-y-0.5 text-[11px]">
                <div className="flex flex-wrap gap-1">
                  {resolveRoleTokensToNames(u.roles).slice(0, 2).map((r) => (
                    <Badge key={r} variant="secondary" className="text-[10px] rounded-xs">{r}</Badge>
                  ))}
                </div>
                <p className="text-muted-foreground truncate max-w-[200px]">
                  {[u.designation, u.departmentName, u.branchName].filter(Boolean).join(' • ') || 'Organization Staff'}
                </p>
              </div>
            );
          },
          meta: { className: 'min-w-[190px]' },
        }),
        columnHelper.accessor('currentIp', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Last / Current IP" />,
          cell: ({ row }) => {
            const u = row.original;
            const ip = u.currentIp || u.lastKnownIp;
            return ip ? (
              <div className="space-y-0.5 text-xs">
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="font-mono font-semibold text-foreground">{ip}</span>
                  {u.ipVersion ? <Badge variant="outline" className="text-[9px]">v{u.ipVersion}</Badge> : null}
                  {u.isCurrentIpBlocked ? <StatusBadge status="Blocked" /> : null}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {[u.city, u.country].filter(Boolean).join(', ') || 'Location unavailable'}
                  {u.sharedIpUserCount > 1 ? ` • Shared (${u.sharedIpUserCount})` : ''}
                </p>
              </div>
            ) : (
              <span className="text-xs text-muted-foreground">No login IP yet</span>
            );
          },
          meta: { className: 'min-w-[200px]' },
        }),
        columnHelper.accessor('accountStatus', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Account Status" />,
          cell: ({ row }) => (
            <div className="space-y-1">
              <StatusBadge status={row.original.accountStatus} />
              <p className="text-[10px] text-muted-foreground">
                {row.original.activeSessionCount} active session{row.original.activeSessionCount === 1 ? '' : 's'}
                {row.original.failedLoginsRecent > 0 ? ` • ${row.original.failedLoginsRecent} fails (24h)` : ''}
              </p>
            </div>
          ),
          meta: { className: 'w-[140px]' },
        }),
        columnHelper.accessor('lastLoginAt', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Last Login" />,
          cell: ({ row }) => (
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {formatSecurityTimestamp(row.original.lastLoginAt)}
            </span>
          ),
          meta: { className: 'w-[150px]' },
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => {
            const u = row.original;
            const ip = u.currentIp || u.lastKnownIp;
            return (
              <div className="flex justify-end gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedUserId(u.id)}
                  className="h-7 px-2.5 text-xs rounded-xs"
                >
                  <Eye className="h-3.5 w-3.5 mr-1" />
                  Inspect
                </Button>
                {canBlockIp && ip && !u.isCurrentIpBlocked ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setBlockTarget({ ip, user: u })}
                    className="h-7 px-2 text-xs text-rose-600 rounded-xs"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                  </Button>
                ) : null}
              </div>
            );
          },
          meta: { className: 'w-[150px] text-right' },
        }),
      ] as unknown as ColumnDef<typeof stockFeatures, UserSecurityRow>[],
    [canBlockIp],
  );

  return (
    <SecurityLayoutShell
      title="User Security & IP Activity Directory"
      subtitle="Identify staff by name, role, branch, IP, active sessions, and open detailed timelines or account controls."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, email, username, or IP address..."
            className="h-9 max-w-sm text-xs rounded-xs"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-[170px] text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Account Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="inactive">Deactivated</SelectItem>
              <SelectItem value="locked">Locked</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <LoadingState label="Loading user security profiles..." className="py-10" />
        ) : (
          <DataTable
            tableName={<span className="text-xs font-semibold">Organization Accounts ({data?.total ?? 0})</span>}
            columns={columns}
            data={data?.items || []}
            sorting={sorting}
            setSorting={setSorting}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            columnFilters={columnFilters}
            setColumnFilters={setColumnFilters}
            tableClassName="min-w-full"
          />
        )}
      </div>

      <UserSecurityDrawer userId={selectedUserId} onClose={() => setSelectedUserId(null)} />

      <IpBlockModal
        open={Boolean(blockTarget)}
        onClose={() => setBlockTarget(null)}
        defaultIp={blockTarget?.ip || ''}
        targetUserId={blockTarget?.user.id}
        targetLabel={blockTarget ? `${blockTarget.user.fullName} (${blockTarget.user.email})` : undefined}
      />
    </SecurityLayoutShell>
  );
};
