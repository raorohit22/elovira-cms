/**
 * @fileoverview Organization Allowlist Mode & Conditional Network Access Policies View
 * @module features/security/views/AccessPoliciesView
 */

import React, { useState } from 'react';
import { Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  ConfirmDialog,
  Input,
  Label,
  LoadingState,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  Switch,
  Textarea,
  toast,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { useRoles } from '@/lib/hooks/use-users';
import { resolveRoleTokensToNames } from '@/lib/role-display';
import { formatPolicyEffectLabel } from '@/lib/display-labels';
import { SecurityLayoutShell } from '../components/SecurityLayoutShell';
import {
  useSecurityMutations,
  useSecurityPoliciesQuery,
  useTrustedNetworksQuery,
} from '../hooks/useSecurityCenter';
import type { SecurityAccessPolicy } from '../types/security';

export const AccessPoliciesView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const canReadRoles = hasAnyPermission(['iam:roles:read', 'iam.role.read', 'users:read']);
  const { data, isLoading } = useSecurityPoliciesQuery();
  const { data: trustedNetworks = [] } = useTrustedNetworksQuery();
  const { data: rbacRoles = [] } = useRoles(canReadRoles);
  const { updateGlobalSettings, createPolicy, updatePolicy, deletePolicy } = useSecurityMutations();

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [effect, setEffect] = useState<SecurityAccessPolicy['effect']>('allow');
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [cidrsInput, setCidrsInput] = useState('');
  const [selectedNetIds, setSelectedNetIds] = useState<string[]>([]);
  const [requireTrustedDevice, setRequireTrustedDevice] = useState(false);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [deleting, setDeleting] = useState<SecurityAccessPolicy | null>(null);

  const canManage = hasAnyPermission(['security.policy.manage', 'security:write']);
  const globalSettings = data?.globalSettings;
  const policies = data?.rules || [];

  const handleToggleGlobal = async (key: 'enforceAllowlist' | 'preventAdminLockout', checked: boolean) => {
    try {
      await updateGlobalSettings.mutateAsync({ [key]: checked });
      toast.success('Organization security settings updated');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to update setting');
    }
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPolicy.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        effect,
        roles: selectedRoleIds,
        ipCidrs: cidrsInput.split(',').map((s) => s.trim()).filter(Boolean),
        trustedNetworkIds: selectedNetIds,
        requireTrustedDevice,
        allowedStartTime: startTime || undefined,
        allowedEndTime: endTime || undefined,
      });
      toast.success(`Created policy "${name.trim()}"`);
      setModalOpen(false);
      setName('');
      setDescription('');
      setSelectedRoleIds([]);
      setCidrsInput('');
      setSelectedNetIds([]);
      setRequireTrustedDevice(false);
      setStartTime('');
      setEndTime('');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to create access policy');
    }
  };

  return (
    <SecurityLayoutShell
      title="Network & Conditional Access Policies"
      subtitle="Configure allowlist-only enforcement, admin lockout protection, and role/network/device/time conditional policies."
      actions={
        canManage ? (
          <Button type="button" size="sm" onClick={() => setModalOpen(true)} className="rounded-xs text-xs">
            <Plus className="h-3.5 w-3.5 mr-1" /> New Conditional Policy
          </Button>
        ) : null
      }
    >
      {isLoading || !globalSettings ? (
        <LoadingState label="Loading security policies..." className="py-10" />
      ) : (
        <div className="space-y-5">
          {/* Global Safeguards & Allowlist Enforcement */}
          <Card className="rounded-xs border-border shadow-xs">
            <CardHeader className="pb-2 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" /> Global Network Enforcement & Safeguards
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <Alert className="rounded-xs">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <AlertDescription className="text-xs">
                  Register at least one active Trusted Network covering your admin IP before enabling{' '}
                  <strong>Allowlist-Only Mode</strong>. Lockout protection blocks accidental admin self-lockouts.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 border border-border rounded-xs">
                  <div className="pr-3">
                    <p className="text-xs font-semibold text-foreground">Enforce IP Allowlist-Only Mode</p>
                    <p className="text-[11px] text-muted-foreground">
                      Allow requests exclusively from active Allow rules & Trusted Clinic Networks.
                    </p>
                  </div>
                  <Switch
                    checked={globalSettings.enforceAllowlist}
                    disabled={!canManage || updateGlobalSettings.isPending}
                    onCheckedChange={(c) => void handleToggleGlobal('enforceAllowlist', c)}
                  />
                </div>

                <div className="flex items-center justify-between p-3 border border-border rounded-xs">
                  <div className="pr-3">
                    <p className="text-xs font-semibold text-foreground">Administrator Self-Lockout Guard</p>
                    <p className="text-[11px] text-muted-foreground">
                      Reject IP blocks or allowlist changes that isolate the active administrator IP.
                    </p>
                  </div>
                  <Switch
                    checked={globalSettings.preventAdminLockout}
                    disabled={!canManage || updateGlobalSettings.isPending}
                    onCheckedChange={(c) => void handleToggleGlobal('preventAdminLockout', c)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Conditional Policies List */}
          <Card className="rounded-xs border-border shadow-xs">
            <CardHeader className="pb-2 border-b border-border">
              <CardTitle className="text-sm font-semibold">Conditional Access Rules ({policies.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-border">
              {policies.length === 0 ? (
                <p className="text-xs text-muted-foreground p-6 text-center">
                  No conditional role/time/network policies defined yet.
                </p>
              ) : (
                policies.map((pol) => (
                  <div key={pol.id} className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-foreground">{pol.name}</span>
                        <Badge variant={pol.effect === 'deny' ? 'destructive' : 'secondary'} className="text-[10px]">
                          {formatPolicyEffectLabel(pol.effect)}
                        </Badge>
                        {pol.requireTrustedDevice ? <Badge variant="outline" className="text-[10px]">Trusted Device</Badge> : null}
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Roles:{' '}
                        {(() => {
                          const displayRoles = resolveRoleTokensToNames(pol.roles, pol.roleNames, rbacRoles);
                          if (displayRoles.length > 0) return displayRoles.join(', ');
                          return pol.roles.length > 0 ? `${pol.roles.length} restricted roles` : 'All';
                        })()}{' '}
                        •{' '}
                        CIDRs: {pol.ipCidrs.length ? pol.ipCidrs.join(', ') : `${pol.trustedNetworkIds.length} trusted networks`}
                        {pol.allowedStartTime && pol.allowedEndTime ? ` • Hours: ${pol.allowedStartTime}-${pol.allowedEndTime} (${pol.timezone})` : ''}
                      </p>
                    </div>
                    {canManage ? (
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={pol.isEnabled}
                          onCheckedChange={(c) =>
                            void updatePolicy
                              .mutateAsync({ id: pol.id, payload: { isEnabled: c } })
                              .then(() => toast.success(c ? 'Policy enabled' : 'Policy paused'))
                          }
                        />
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label="Delete policy"
                          onClick={() => setDeleting(pol)}
                          className="text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Conditional Access Policy" className="sm:max-w-lg">
        <form onSubmit={handleCreatePolicy} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="pol-name" className="text-xs font-semibold">Policy Name *</Label>
              <Input id="pol-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Org Admin Office Network Only" className="h-9 text-xs rounded-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Policy Effect</Label>
              <Select value={effect} onValueChange={(v) => setEffect(v as SecurityAccessPolicy['effect'])}>
                <SelectTrigger className="h-9 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="allow">Allow Only Matching Conditions</SelectItem>
                  <SelectItem value="deny">Deny Matching Conditions</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-semibold">Applies to Roles (leave empty for all roles)</Label>
              {rbacRoles.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {rbacRoles.map((role) => {
                    const checked = selectedRoleIds.includes(role.id);
                    return (
                      <label
                        key={role.id}
                        className="inline-flex items-center gap-1.5 text-xs border border-border rounded-xs px-2.5 py-1 cursor-pointer"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(c) =>
                            setSelectedRoleIds((prev) =>
                              c ? [...prev, role.id] : prev.filter((id) => id !== role.id),
                            )
                          }
                        />
                        <span>{role.name}</span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  No role catalog available in current permission scope; policy will apply across all roles.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pol-cidrs" className="text-xs font-semibold">IP / CIDR Ranges (comma separated)</Label>
            <Input id="pol-cidrs" value={cidrsInput} onChange={(e) => setCidrsInput(e.target.value)} placeholder="192.168.10.0/24, 10.0.0.0/16" className="h-9 text-xs font-mono rounded-xs" />
          </div>

          {trustedNetworks.length > 0 ? (
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Or Bind Trusted Clinic Networks</Label>
              <div className="flex flex-wrap gap-2">
                {trustedNetworks.map((net) => {
                  const checked = selectedNetIds.includes(net.id);
                  return (
                    <label key={net.id} className="inline-flex items-center gap-1.5 text-xs border border-border rounded-xs px-2.5 py-1 cursor-pointer">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(c) =>
                          setSelectedNetIds((prev) => (c ? [...prev, net.id] : prev.filter((id) => id !== net.id)))
                        }
                      />
                      <span>{net.networkName || net.cidr}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="pol-start" className="text-xs font-semibold">Allowed Start Time</Label>
              <Input id="pol-start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="h-9 text-xs rounded-xs" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pol-end" className="text-xs font-semibold">Allowed End Time</Label>
              <Input id="pol-end" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="h-9 text-xs rounded-xs" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <Checkbox checked={requireTrustedDevice} onCheckedChange={(c) => setRequireTrustedDevice(Boolean(c))} />
            <span>Require registered Trusted Browser/Device</span>
          </label>

          <div className="space-y-1.5">
            <Label htmlFor="pol-desc" className="text-xs font-semibold">Notes</Label>
            <Textarea id="pol-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="text-xs rounded-xs" />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)} className="rounded-xs text-xs">Cancel</Button>
            <Button type="submit" size="sm" disabled={createPolicy.isPending} className="rounded-xs text-xs">
              {createPolicy.isPending ? <Spinner className="h-3.5 w-3.5 mr-1" /> : null} Save Policy
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        variant="destructive"
        title="Delete Conditional Policy"
        description={`Delete security policy "${deleting?.name}"?`}
        onConfirm={async () => {
          if (!deleting) return;
          await deletePolicy.mutateAsync(deleting.id);
          toast.success('Policy deleted');
          setDeleting(null);
        }}
      />
    </SecurityLayoutShell>
  );
};
