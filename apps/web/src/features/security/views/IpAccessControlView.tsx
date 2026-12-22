/**
 * @fileoverview Enterprise IP & CIDR Blocklist / Allowlist Management View
 * @module features/security/views/IpAccessControlView
 */

import React, { useMemo, useState } from 'react';
import { Plus, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  createColumnHelper,
  DataTable,
  DataTableColumnHeader,
  LoadingState,
  StatusBadge,
  Tabs,
  TabsList,
  TabsTrigger,
  toast,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { IpBlockModal } from '../components/IpBlockModal';
import { IpRuleUsersCell } from '../components/IpRuleUsersCell';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import { UnblockIpModal } from '../components/UnblockIpModal';
import { UserSecurityDrawer } from '../components/UserSecurityDrawer';
import { useIpRulesQuery, useSecurityMutations } from '../hooks/useSecurityCenter';
import type { IpRuleItem } from '../types/security';
import { formatSecurityTimestamp, getIpRuleUsersSearchText } from '../utils/ip-validation';
import { formatSecurityScopeLabel } from '@/lib/display-labels';

const columnHelper = createColumnHelper<typeof stockFeatures, IpRuleItem>();

export const IpAccessControlView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const { data: rules = [], isLoading } = useIpRulesQuery(true);
  const { deleteIpRule } = useSecurityMutations();

  const [tab, setTab] = useState<'active_blocks' | 'allowlist' | 'history'>('active_blocks');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<'block' | 'allow'>('block');
  const [unblockRule, setUnblockRule] = useState<IpRuleItem | null>(null);
  const [deletingRule, setDeletingRule] = useState<IpRuleItem | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const canBlock = hasAnyPermission(['security.ip.block', 'security.ip.manage', 'security:write']);
  const canUnblock = hasAnyPermission(['security.ip.unblock', 'security.ip.manage', 'security:write']);

  const filteredData = useMemo(() => {
    if (tab === 'active_blocks') {
      return rules.filter((r) => r.action === 'block' && (r.status === 'active' || r.status === 'scheduled'));
    }
    if (tab === 'allowlist') {
      return rules.filter((r) => r.action === 'allow' && (r.status === 'active' || r.status === 'scheduled'));
    }
    return rules.filter((r) => r.status === 'unblocked' || r.status === 'expired');
  }, [rules, tab]);

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor('cidr', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="IP / CIDR Rule" />,
          cell: ({ row }) => {
            const r = row.original;
            return (
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-semibold text-foreground">{r.cidr}</span>
                  <Badge variant="outline" className="text-[10px]">IPv{r.ipVersion}</Badge>
                  <Badge variant="secondary" className="text-[10px]">{formatSecurityScopeLabel(r.scope)}</Badge>
                </div>
                {r.networkName ? <p className="text-[11px] text-primary font-medium">{r.networkName}</p> : null}
              </div>
            );
          },
          meta: { className: 'min-w-[210px]' },
        }),
        columnHelper.accessor((row) => getIpRuleUsersSearchText(row), {
          id: 'associatedUsers',
          header: ({ column }) => <DataTableColumnHeader column={column} title="Associated Users" />,
          cell: ({ row }) => (
            <IpRuleUsersCell rule={row.original} onInspectUser={setSelectedUserId} />
          ),
          meta: { className: 'min-w-[230px]' },
        }),
        columnHelper.accessor('status', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Decision & Status" />,
          cell: ({ row }) => {
            const r = row.original;
            return (
              <div className="flex items-center gap-1.5">
                <StatusBadge status={r.action === 'block' ? 'Blocked' : 'Allowed'} />
                <StatusBadge status={r.status} />
              </div>
            );
          },
          meta: { className: 'w-[170px]' },
        }),
        columnHelper.accessor('reason', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Reason & Audit Context" />,
          cell: ({ row }) => {
            const r = row.original;
            return (
              <div className="text-xs space-y-0.5">
                <p className="text-foreground font-medium">{r.reason}</p>
                {r.unblockedAt ? (
                  <p className="text-[11px] text-muted-foreground">
                    Unblocked {formatSecurityTimestamp(r.unblockedAt)} by {r.unblockedByName || r.unblockedBy || 'Admin'} ({r.unblockReason || '—'})
                  </p>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    Hits: {r.hitCount} {r.expiresAt ? `• Expires ${formatSecurityTimestamp(r.expiresAt)}` : '• Permanent'}
                    {r.createdByName ? ` • By ${r.createdByName}` : ''}
                  </p>
                )}
              </div>
            );
          },
          meta: { className: 'min-w-[240px]' },
        }),
        columnHelper.accessor('createdAt', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Created" />,
          cell: ({ row }) => (
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {formatSecurityTimestamp(row.original.createdAt)}
            </span>
          ),
          meta: { className: 'w-[140px]' },
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => {
            const r = row.original;
            const isLiveBlock = r.action === 'block' && (r.status === 'active' || r.status === 'scheduled');
            return (
              <div className="flex justify-end gap-1.5">
                {canUnblock && isLiveBlock ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setUnblockRule(r)}
                    className="h-7 px-2 text-xs rounded-xs"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 mr-1 text-emerald-600" />
                    Unblock
                  </Button>
                ) : null}
                {canBlock ? (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Delete rule"
                    onClick={() => setDeletingRule(r)}
                    className="text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                ) : null}
              </div>
            );
          },
          meta: { className: 'w-[140px] text-right' },
        }),
      ] as unknown as ColumnDef<typeof stockFeatures, IpRuleItem>[],
    [canBlock, canUnblock],
  );

  return (
    <SecurityLayoutShell
      title="IP Access Control (Denylist & Allowlist)"
      subtitle="Manage single IPv4/IPv6 addresses and CIDR ranges with temporary TTLs, shared clinic warnings, and audited unblock history."
      actions={
        canBlock ? (
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setModalAction('allow');
                setModalOpen(true);
              }}
              className="rounded-xs text-xs"
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> Allow IP / Exception
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => {
                setModalAction('block');
                setModalOpen(true);
              }}
              className="rounded-xs text-xs"
            >
              <ShieldOff className="h-3.5 w-3.5 mr-1" /> Block IP / CIDR
            </Button>
          </div>
        ) : null
      }
    >
      <div className="space-y-4">
        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
          <TabsList className="rounded-xs">
            <TabsTrigger value="active_blocks" className="text-xs">
              Active Blocks ({rules.filter((r) => r.action === 'block' && (r.status === 'active' || r.status === 'scheduled')).length})
            </TabsTrigger>
            <TabsTrigger value="allowlist" className="text-xs">
              Active Allowlist ({rules.filter((r) => r.action === 'allow' && (r.status === 'active' || r.status === 'scheduled')).length})
            </TabsTrigger>
            <TabsTrigger value="history" className="text-xs">
              Unblocked & Expired History ({rules.filter((r) => r.status === 'unblocked' || r.status === 'expired').length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading ? (
          <LoadingState label="Loading IP rules..." className="py-10" />
        ) : (
          <DataTable
            tableName={<span className="text-xs font-semibold">Network Access Rules</span>}
            columns={columns}
            data={filteredData}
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

      <IpBlockModal open={modalOpen} onClose={() => setModalOpen(false)} defaultAction={modalAction} />
      <UnblockIpModal rule={unblockRule} onClose={() => setUnblockRule(null)} />
      <UserSecurityDrawer userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      <ConfirmDialog
        isOpen={Boolean(deletingRule)}
        onClose={() => setDeletingRule(null)}
        variant="destructive"
        title="Delete IP Access Rule"
        description={`Permanently delete ${deletingRule?.cidr}? Prefer Unblock to retain unblock history.`}
        onConfirm={async () => {
          if (!deletingRule) return;
          await deleteIpRule.mutateAsync(deletingRule.id);
          toast.success('IP rule deleted');
          setDeletingRule(null);
        }}
      />
    </SecurityLayoutShell>
  );
};
