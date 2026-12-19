/**
 * @fileoverview Registered Browsers & Devices Governance View
 * @module features/security/views/DeviceManagementView
 */

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Laptop, ShieldOff, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  createColumnHelper,
  DataTable,
  DataTableColumnHeader,
  LoadingState,
  StatusBadge,
  toast,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import { useSecurityDevicesQuery, useSecurityMutations } from '../hooks/useSecurityCenter';
import type { RegisteredDeviceItem } from '../types/security';
import { formatSecurityTimestamp } from '../utils/ip-validation';

const columnHelper = createColumnHelper<typeof stockFeatures, RegisteredDeviceItem>();

export const DeviceManagementView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const { data: devices = [], isLoading } = useSecurityDevicesQuery();
  const { trustDevice, removeDevice } = useSecurityMutations();

  const [deleting, setDeleting] = useState<RegisteredDeviceItem | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const canManage = hasAnyPermission(['security.devices.manage', 'security:write']);

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor('deviceName', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Device & Client" />,
          cell: ({ row }) => {
            const d = row.original;
            return (
              <div className="flex items-start gap-2">
                <Laptop className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    {d.deviceName || `${d.browserName || 'Browser'} on ${d.osName || 'OS'}`}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Type: {d.deviceType} • {d.isRegisteredToken ? 'Registered Token' : 'Session Seen'}
                  </p>
                </div>
              </div>
            );
          },
          meta: { className: 'min-w-[230px]' },
        }),
        columnHelper.accessor('userFullName', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Staff / User" />,
          cell: ({ row }) => (
            <div className="text-xs">
              <p className="font-medium text-foreground">{row.original.userFullName || row.original.userId}</p>
              <p className="text-[11px] text-muted-foreground">{row.original.userEmail || '—'}</p>
            </div>
          ),
          meta: { className: 'min-w-[180px]' },
        }),
        columnHelper.accessor('ipAddress', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Last IP & Location" />,
          cell: ({ row }) => (
            <div className="text-xs">
              <span className="font-mono font-semibold">{row.original.ipAddress}</span>
              <p className="text-[11px] text-muted-foreground">
                {[row.original.city, row.original.country].filter(Boolean).join(', ') || 'Location unavailable'}
              </p>
            </div>
          ),
          meta: { className: 'w-[170px]' },
        }),
        columnHelper.accessor('trusted', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Trust State" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-1.5">
              <StatusBadge status={row.original.trusted ? 'Trusted' : 'Untrusted'} />
              {row.original.isRegisteredToken ? <Badge variant="outline" className="text-[10px]">Cookie Token</Badge> : null}
            </div>
          ),
          meta: { className: 'w-[160px]' },
        }),
        columnHelper.accessor('lastActiveAt', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Last Seen" />,
          cell: ({ row }) => (
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {formatSecurityTimestamp(row.original.lastActiveAt)}
            </span>
          ),
          meta: { className: 'w-[140px]' },
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) =>
            canManage ? (
              <div className="flex justify-end gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void trustDevice
                      .mutateAsync({ id: row.original.id, trusted: !row.original.trusted })
                      .then(() =>
                        toast.success(row.original.trusted ? 'Device marked untrusted' : 'Device marked trusted'),
                      )
                  }
                  className="h-7 px-2 text-xs rounded-xs"
                >
                  {row.original.trusted ? (
                    <ShieldOff className="h-3.5 w-3.5 mr-1 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-600" />
                  )}
                  {row.original.trusted ? 'Untrust' : 'Trust'}
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Remove device"
                  onClick={() => setDeleting(row.original)}
                  className="text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : null,
          meta: { className: 'w-[140px] text-right' },
        }),
      ] as unknown as ColumnDef<typeof stockFeatures, RegisteredDeviceItem>[],
    [canManage, trustDevice],
  );

  return (
    <SecurityLayoutShell
      title="Device & Browser Management"
      subtitle="Review server-registered browser tokens and User-Agent telemetry without unreliable client fingerprinting."
    >
      {isLoading ? (
        <LoadingState label="Loading registered devices..." className="py-10" />
      ) : (
        <DataTable
          tableName={<span className="text-xs font-semibold">Registered Devices ({devices.length})</span>}
          columns={columns}
          data={devices}
          sorting={sorting}
          setSorting={setSorting}
          globalFilter={globalFilter}
          setGlobalFilter={setGlobalFilter}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          tableClassName="min-w-full"
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        variant="destructive"
        title="Remove Registered Device"
        description={`Remove ${deleting?.deviceName || 'this device'} from trusted registry?`}
        onConfirm={async () => {
          if (!deleting) return;
          await removeDevice.mutateAsync(deleting.id);
          toast.success('Device removed');
          setDeleting(null);
        }}
      />
    </SecurityLayoutShell>
  );
};
