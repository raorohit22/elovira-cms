/**
 * @fileoverview Trusted Clinic & Branch Network Registry View
 * @module features/security/views/TrustedNetworksView
 */

import React, { useMemo, useState } from 'react';
import { Network, Plus, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  createColumnHelper,
  DataTable,
  DataTableColumnHeader,
  Input,
  Label,
  LoadingState,
  Modal,
  Spinner,
  StatusBadge,
  Textarea,
  toast,
  stockFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import { useSecurityMutations, useTrustedNetworksQuery } from '../hooks/useSecurityCenter';
import type { IpRuleItem } from '../types/security';
import { formatSecurityTimestamp, isValidIpOrCidrInput } from '../utils/ip-validation';

const columnHelper = createColumnHelper<typeof stockFeatures, IpRuleItem>();

export const TrustedNetworksView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const { data: networks = [], isLoading } = useTrustedNetworksQuery();
  const { createTrustedNetwork, deleteIpRule } = useSecurityMutations();

  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [cidr, setCidr] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [reviewAt, setReviewAt] = useState('');
  const [deleting, setDeleting] = useState<IpRuleItem | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const canManage = hasAnyPermission(['security.network.manage', 'security:write']);

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor('networkName', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Clinic Network" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <Network className="h-4 w-4 text-primary shrink-0" />
              <div>
                <p className="text-xs font-semibold text-foreground">{row.original.networkName || 'Trusted Clinic Range'}</p>
                <p className="text-[11px] font-mono text-muted-foreground">{row.original.cidr}</p>
              </div>
            </div>
          ),
          meta: { className: 'min-w-[220px]' },
        }),
        columnHelper.accessor('status', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-1.5">
              <StatusBadge status="Allowed" />
              <Badge variant="outline" className="text-[10px]">IPv{row.original.ipVersion}</Badge>
            </div>
          ),
          meta: { className: 'w-[140px]' },
        }),
        columnHelper.accessor('reason', {
          header: ({ column }) => <DataTableColumnHeader column={column} title="Approval & Review" />,
          cell: ({ row }) => (
            <div className="text-xs space-y-0.5">
              <p className="text-foreground">{row.original.reason}</p>
              <p className="text-[11px] text-muted-foreground">
                Approved by {row.original.approvedBy || row.original.createdBy || 'Admin'}
                {row.original.reviewAt ? ` • Review ${formatSecurityTimestamp(row.original.reviewAt)}` : ''}
              </p>
            </div>
          ),
          meta: { className: 'min-w-[240px]' },
        }),
        columnHelper.display({
          id: 'actions',
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) =>
            canManage ? (
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Remove trusted network"
                  onClick={() => setDeleting(row.original)}
                  className="text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : null,
          meta: { className: 'w-[70px] text-right' },
        }),
      ] as unknown as ColumnDef<typeof stockFeatures, IpRuleItem>[],
    [canManage],
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIpOrCidrInput(cidr)) {
      toast.error('Enter valid IP or CIDR range');
      return;
    }
    try {
      await createTrustedNetwork.mutateAsync({
        ipAddress: cidr.trim(),
        action: 'allow',
        ruleMode: 'trusted_network',
        networkName: name.trim(),
        reason: reason.trim(),
        description: description.trim() || undefined,
        reviewAt: reviewAt ? new Date(reviewAt).toISOString() : undefined,
      });
      toast.success(`Registered trusted network "${name.trim()}"`);
      setAddOpen(false);
      setName('');
      setCidr('');
      setReason('');
      setDescription('');
      setReviewAt('');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to register trusted network');
    }
  };

  return (
    <SecurityLayoutShell
      title="Trusted Clinic Networks"
      subtitle="Register authorized Main Clinic, Branch Office, and VPN CIDR ranges used by allowlists and conditional policies."
      actions={
        canManage ? (
          <Button type="button" size="sm" onClick={() => setAddOpen(true)} className="rounded-xs text-xs">
            <Plus className="h-3.5 w-3.5 mr-1" /> Register Trusted Network
          </Button>
        ) : null
      }
    >
      {isLoading ? (
        <LoadingState label="Loading trusted networks..." className="py-10" />
      ) : (
        <DataTable
          tableName={<span className="text-xs font-semibold">Authorized Networks ({networks.length})</span>}
          columns={columns}
          data={networks}
          sorting={sorting}
          setSorting={setSorting}
          globalFilter={globalFilter}
          setGlobalFilter={setGlobalFilter}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          tableClassName="min-w-full"
        />
      )}

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Register Trusted Clinic Network" className="sm:max-w-lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="net-name" className="text-xs font-semibold">Network Name *</Label>
            <Input id="net-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Main Clinic Office Fiber" className="h-9 text-xs rounded-xs" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="net-cidr" className="text-xs font-semibold">IP / CIDR Range *</Label>
            <Input id="net-cidr" required value={cidr} onChange={(e) => setCidr(e.target.value)} placeholder="e.g. 192.168.10.0/24 or 10.20.0.0/16" className="h-9 text-xs font-mono rounded-xs" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="net-reason" className="text-xs font-semibold">Approval Reason *</Label>
              <Input id="net-reason" required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Static clinic WAN gateway" className="h-9 text-xs rounded-xs" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="net-review" className="text-xs font-semibold">Next Review Date</Label>
              <Input id="net-review" type="date" value={reviewAt} onChange={(e) => setReviewAt(e.target.value)} className="h-9 text-xs rounded-xs" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="net-desc" className="text-xs font-semibold">Description</Label>
            <Textarea id="net-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Branch location, ISP, or IT ticket notes..." className="text-xs rounded-xs" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button type="button" variant="outline" size="sm" onClick={() => setAddOpen(false)} className="rounded-xs text-xs">Cancel</Button>
            <Button type="submit" size="sm" disabled={createTrustedNetwork.isPending} className="rounded-xs text-xs">
              {createTrustedNetwork.isPending ? <Spinner className="h-3.5 w-3.5 mr-1" /> : null} Save Network
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        variant="destructive"
        title="Remove Trusted Network"
        description={`Remove "${deleting?.networkName || deleting?.cidr}" from authorized networks?`}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteIpRule.mutateAsync(deleting.id);
          toast.success('Trusted network removed');
          setDeleting(null);
        }}
      />
    </SecurityLayoutShell>
  );
};
