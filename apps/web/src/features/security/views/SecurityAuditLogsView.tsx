/**
 * @fileoverview Persisted PostgreSQL Security & Network Audit Logs View + CSV Export
 * @module features/security/views/SecurityAuditLogsView
 */

import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Button,
  createColumnHelper,
  DataTable,
  DataTableColumnHeader,
  LoadingState,
  toast,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import { useSecurityAuditQuery } from '../hooks/useSecurityCenter';
import { securityApi } from '../services/security-api';
import type { SecurityAuditLogItem } from '../types/security';
import { formatSecurityTimestamp } from '../utils/ip-validation';
import { formatMachineLabel, formatSecurityActionLabel } from '@/lib/display-labels';

const columnHelper = createColumnHelper<typeof stockFeatures, SecurityAuditLogItem>();

export const SecurityAuditLogsView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const { data: logs = [], isLoading } = useSecurityAuditQuery();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const canExport = hasAnyPermission(['security.audit.read', 'security:read']);

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor('createdAt', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Timestamp" />,
          cell: ({ row }) => (
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {formatSecurityTimestamp(row.original.createdAt)}
            </span>
          ),
          meta: { className: 'w-[155px]' },
        }),
        columnHelper.accessor('action', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Security Action" />,
          cell: ({ row }) => (
            <span className="text-xs font-semibold text-foreground">
              {formatSecurityActionLabel(row.original.action)}
            </span>
          ),
          meta: { className: 'min-w-[200px]' },
        }),
        columnHelper.accessor('actorId', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Actor" />,
          cell: ({ row }) => (
            <span className="text-xs font-medium text-foreground">
              {row.original.actorName || row.original.actorEmail || row.original.actorId}
            </span>
          ),
          meta: { className: 'w-[170px]' },
        }),
        columnHelper.accessor('resource', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Target Resource" />,
          cell: ({ row }) => (
            <span className="text-xs text-muted-foreground">
              {formatMachineLabel(row.original.resource)}
            </span>
          ),
          meta: { className: 'min-w-[180px]' },
        }),
        columnHelper.accessor('ipAddress', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Verified IP" />,
          cell: ({ row }) => (
            <span className="font-mono text-xs text-foreground">{row.original.ipAddress || '—'}</span>
          ),
          meta: { className: 'w-[135px]' },
        }),
      ] as unknown as ColumnDef<typeof stockFeatures, SecurityAuditLogItem>[],
    [],
  );

  return (
    <SecurityLayoutShell
      title="Security & Network Audit Logs"
      subtitle="Immutable compliance log capturing IP blocks, unblocks, policy updates, device trust, and account restrictions."
      actions={
        canExport ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              void securityApi.exportAuditCsv().catch(() => toast.error('Failed to export security audit logs'))
            }
            className="rounded-xs text-xs"
          >
            <Download className="h-3.5 w-3.5 mr-1" /> Export CSV
          </Button>
        ) : null
      }
    >
      {isLoading ? (
        <LoadingState label="Loading persisted security audit logs..." className="py-10" />
      ) : (
        <DataTable
          tableName={<span className="text-xs font-semibold">Audit Trail ({logs.length})</span>}
          columns={columns}
          data={logs}
          sorting={sorting}
          setSorting={setSorting}
          globalFilter={globalFilter}
          setGlobalFilter={setGlobalFilter}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          tableClassName="min-w-full"
        />
      )}
    </SecurityLayoutShell>
  );
};
