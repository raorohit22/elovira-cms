/**
 * @fileoverview IP & CIDR Block / Allow Rule Dialog with Shared-Network & Lockout Preview
 * @module features/security/components/IpBlockModal
 */

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  Button,
  Checkbox,
  Input,
  Label,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  Textarea,
  toast,
} from '@elovira/ui';
import { useSecurityMutations } from '../hooks/useSecurityCenter';
import { securityApi } from '../services/security-api';
import type { CreateIpRulePayload, IpRuleAction, IpRuleScope } from '../types/security';
import { isValidIpOrCidrInput } from '../utils/ip-validation';

export interface IpBlockModalProps {
  open: boolean;
  onClose: () => void;
  defaultIp?: string;
  defaultAction?: IpRuleAction;
  defaultScope?: IpRuleScope;
  targetUserId?: string;
  targetLabel?: string;
}

const IpBlockForm: React.FC<Omit<IpBlockModalProps, 'open'>> = ({
  onClose,
  defaultIp = '',
  defaultAction = 'block',
  defaultScope,
  targetUserId,
  targetLabel,
}) => {
  const { createIpRule } = useSecurityMutations();

  const [ipAddress, setIpAddress] = useState(defaultIp);
  const [action, setAction] = useState<IpRuleAction>(defaultAction);
  const [scope, setScope] = useState<IpRuleScope>(defaultScope || (targetUserId ? 'user' : 'tenant'));
  const [durationPreset, setDurationPreset] = useState<CreateIpRulePayload['durationPreset']>('24h');
  const [customExpiresAt, setCustomExpiresAt] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [confirmShared, setConfirmShared] = useState(false);

  const ipValid = isValidIpOrCidrInput(ipAddress);

  const { data: impact, isFetching: impactLoading } = useQuery({
    queryKey: ['security', 'ip-impact', ipAddress.trim(), scope, targetUserId],
    queryFn: () => securityApi.previewIpImpact({ ipAddress: ipAddress.trim(), scope, targetUserId }),
    enabled: action === 'block' && ipValid,
    staleTime: 5_000,
    retry: false,
  });

  const blockedBySelfLock =
    action === 'block' &&
    Boolean(impact?.wouldAffectCallerIp) &&
    (scope !== 'user' || !targetUserId) &&
    !impact?.hasActiveEmergencyAllowRule;
  const requiresSharedConfirm = action === 'block' && scope !== 'user' && Boolean(impact?.sharedNetworkWarning);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipValid) {
      toast.error('Enter a valid IPv4, IPv6, or CIDR address');
      return;
    }
    if (!reason.trim()) {
      toast.error('Provide a clear security reason');
      return;
    }
    if (requiresSharedConfirm && !confirmShared) {
      toast.error('Confirm shared clinic network impact before blocking');
      return;
    }

    try {
      await createIpRule.mutateAsync({
        ipAddress: ipAddress.trim(),
        action,
        ruleMode: ipAddress.includes('/') ? 'cidr_range' : 'single_ip',
        scope,
        targetUserId: scope === 'user' ? targetUserId : undefined,
        durationPreset,
        expiresAt: durationPreset === 'custom' && customExpiresAt ? new Date(customExpiresAt).toISOString() : undefined,
        reason: reason.trim(),
        description: description.trim() || undefined,
        confirmSharedNetworkBlock: confirmShared,
      });
      toast.success(action === 'block' ? `Blocked ${ipAddress.trim()}` : `Allow rule saved for ${ipAddress.trim()}`);
      onClose();
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to apply IP rule');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {targetLabel ? (
        <div className="p-2.5 rounded-xs border border-border bg-muted/40 text-xs">
          Target account context: <span className="font-semibold text-foreground">{targetLabel}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="ip-rule-address" className="text-xs font-semibold">
            IP Address or CIDR Range <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="ip-rule-address"
            value={ipAddress}
            onChange={(e) => {
              setIpAddress(e.target.value);
              setConfirmShared(false);
            }}
            placeholder="e.g. 203.0.113.25 or 192.168.1.0/24 or 2001:db8::/32"
            className="h-9 text-xs font-mono rounded-xs"
          />
          {ipAddress && !ipValid ? (
            <p className="text-[11px] text-rose-600">Enter valid IPv4, IPv6, or CIDR syntax.</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Rule Action</Label>
          <Select value={action} onValueChange={(v) => setAction(v as IpRuleAction)}>
            <SelectTrigger className="h-9 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="block">Block Traffic (Deny)</SelectItem>
              <SelectItem value="allow">Allow Traffic (Exception / Trusted)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Scope</Label>
          <Select value={scope} onValueChange={(v) => setScope(v as IpRuleScope)}>
            <SelectTrigger className="h-9 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tenant">Current Organization</SelectItem>
              <SelectItem value="application">Entire Application</SelectItem>
              {targetUserId ? <SelectItem value="user">Specific User Account Only</SelectItem> : null}
              <SelectItem value="branch">Selected Clinic Branch</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Block Duration</Label>
          <Select
            value={durationPreset || '24h'}
            onValueChange={(v) => setDurationPreset(v as CreateIpRulePayload['durationPreset'])}
          >
            <SelectTrigger className="h-9 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15m">15 Minutes</SelectItem>
              <SelectItem value="1h">1 Hour</SelectItem>
              <SelectItem value="6h">6 Hours</SelectItem>
              <SelectItem value="24h">24 Hours</SelectItem>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="permanent">Permanent</SelectItem>
              <SelectItem value="custom">Custom Expiration</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {durationPreset === 'custom' ? (
          <div className="space-y-1.5">
            <Label htmlFor="custom-exp" className="text-xs font-semibold">
              Expires At
            </Label>
            <Input
              id="custom-exp"
              type="datetime-local"
              value={customExpiresAt}
              onChange={(e) => setCustomExpiresAt(e.target.value)}
              required
              className="h-9 text-xs rounded-xs"
            />
          </div>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ip-reason" className="text-xs font-semibold">
          Security Reason <span className="text-rose-500">*</span>
        </Label>
        <Input
          id="ip-reason"
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Repeated failed login attempts outside clinic hours"
          className="h-9 text-xs rounded-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ip-desc" className="text-xs font-semibold">
          Investigation Notes / Description
        </Label>
        <Textarea
          id="ip-desc"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Incident reference, affected gateway, or administrative context..."
          className="text-xs rounded-xs"
        />
      </div>

      {impactLoading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Spinner className="h-3.5 w-3.5" /> Checking clinic network impact...
        </div>
      ) : null}

      {blockedBySelfLock ? (
        <Alert variant="destructive" className="rounded-xs">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-xs">
            <strong>Admin Lockout Protection:</strong> blocking <code>{impact?.cidr}</code> covers your active workstation IP ({impact?.callerIp}). Add a trusted management allow rule or narrow scope before proceeding.
          </AlertDescription>
        </Alert>
      ) : null}

      {requiresSharedConfirm && impact ? (
        <Alert className="rounded-xs border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-xs space-y-2">
            <p>
              <strong>Shared Clinic Network Warning:</strong> {impact.affectedUsersCount} users authenticated from{' '}
              <code>{impact.cidr}</code> (including {impact.affectedUsersSample.slice(0, 3).map((u) => u.fullName).join(', ')}). Blocking this IP may lock out all staff sharing this clinic NAT.
            </p>
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <Checkbox checked={confirmShared} onCheckedChange={(c) => setConfirmShared(Boolean(c))} />
              <span>I confirm multiple clinic users share this IP/CIDR and approve the block.</span>
            </label>
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="flex justify-end gap-2 pt-2 border-t border-border">
        <Button type="button" variant="outline" size="sm" onClick={onClose} className="rounded-xs text-xs">
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          variant={action === 'block' ? 'destructive' : 'default'}
          disabled={!ipValid || !reason.trim() || createIpRule.isPending || blockedBySelfLock}
          className="rounded-xs text-xs"
        >
          {createIpRule.isPending ? (
            <Spinner className="h-3.5 w-3.5 mr-1.5" />
          ) : action === 'block' ? (
            <ShieldAlert className="h-3.5 w-3.5 mr-1.5" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
          )}
          {action === 'block' ? 'Confirm IP Block' : 'Save Allow Rule'}
        </Button>
      </div>
    </form>
  );
};

export const IpBlockModal: React.FC<IpBlockModalProps> = ({ open, onClose, ...rest }) => (
  <Modal
    isOpen={open}
    onClose={onClose}
    title={rest.defaultAction === 'allow' ? 'Allow IP Address / CIDR Range' : 'Block IP Address / CIDR Range'}
    className="sm:max-w-lg"
  >
    {open ? (
      <IpBlockForm
        key={`${rest.defaultIp || ''}-${rest.defaultAction || 'block'}-${rest.targetUserId || ''}`}
        onClose={onClose}
        {...rest}
      />
    ) : null}
  </Modal>
);
