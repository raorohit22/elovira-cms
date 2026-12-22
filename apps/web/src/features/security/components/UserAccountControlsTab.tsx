/**
 * @fileoverview User Account Suspension, Session Revocation & Credential Recovery Panel
 * @module features/security/components/UserAccountControlsTab
 */

import React, { useState } from 'react';
import { Ban, KeyRound, LogOut, RotateCcw, ShieldAlert, Unlock } from 'lucide-react';
import { Button, Checkbox, Input, Label, Spinner, StatusBadge, toast } from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { useSecurityMutations } from '../hooks/useSecurityCenter';
import type { UserSecurityProfile } from '../types/security';
import { formatSecurityTimestamp } from '../utils/ip-validation';
import { formatSecurityActionLabel } from '@/lib/display-labels';

export const UserAccountControlsTab: React.FC<{
  profile: UserSecurityProfile;
  onBlockCurrentIp: (ip: string) => void;
}> = ({ profile, onBlockCurrentIp }) => {
  const { user: currentUser, hasAnyPermission } = usePermissions();
  const { suspendUser, restoreUser, unlockUser, forcePasswordReset, revokeAllUserSessions } = useSecurityMutations();

  const [reason, setReason] = useState('');
  const [suspendUntil, setSuspendUntil] = useState('');
  const [permanentDeactivate, setPermanentDeactivate] = useState(false);

  const canSuspend = hasAnyPermission(['security.accounts.suspend', 'security:write']);
  const canRestore = hasAnyPermission(['security.accounts.restore', 'security:write']);
  const canRevoke = hasAnyPermission(['security.sessions.revoke', 'security:write']);
  const canBlockIp = hasAnyPermission(['security.ip.block', 'security:write']);

  const isSelf = currentUser?.id === profile.user.id;
  const isSuspendedOrInactive = profile.user.accountStatus !== 'active';

  const runAction = async (label: string, fn: () => Promise<unknown>) => {
    if (!reason.trim()) {
      toast.error('Provide an audit reason before executing this security action');
      return;
    }
    try {
      await fn();
      toast.success(label);
      setReason('');
      setSuspendUntil('');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Security action failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xs border border-border bg-muted/30 space-y-2">
        <Label htmlFor="acct-action-reason" className="text-xs font-semibold">
          Administrative Action Reason <span className="text-rose-500">*</span>
        </Label>
        <Input
          id="acct-action-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Document incident reference or administrative justification..."
          className="h-9 text-xs rounded-xs bg-background"
        />
      </div>

      {/* Account Suspension / Restoration vs Network IP Blocking */}
      <div className="p-3.5 rounded-xs border border-border space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wide text-foreground">
              Account Access Restrictions (User-Level)
            </h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Restricts account login across all networks, independent of IP blocking.
            </p>
          </div>
          <StatusBadge status={profile.user.accountStatus} />
        </div>

        {!isSuspendedOrInactive && canSuspend ? (
          <div className="space-y-2.5 pt-2 border-t border-border">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="suspend-until" className="text-[11px] text-muted-foreground">
                  Temporary Expiry (Optional)
                </Label>
                <Input
                  id="suspend-until"
                  type="datetime-local"
                  disabled={permanentDeactivate}
                  value={suspendUntil}
                  onChange={(e) => setSuspendUntil(e.target.value)}
                  className="h-8 text-xs rounded-xs"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <Checkbox
                    checked={permanentDeactivate}
                    onCheckedChange={(v) => setPermanentDeactivate(Boolean(v))}
                  />
                  <span>Permanent Deactivation</span>
                </label>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={isSelf || suspendUser.isPending}
              onClick={() =>
                void runAction(
                  permanentDeactivate ? 'Account deactivated & sessions revoked' : 'Account suspended & sessions revoked',
                  () =>
                    suspendUser.mutateAsync({
                      userId: profile.user.id,
                      payload: {
                        reason: reason.trim(),
                        expiresAt: !permanentDeactivate && suspendUntil ? new Date(suspendUntil).toISOString() : undefined,
                        permanentDeactivate,
                      },
                    }),
                )
              }
              className="rounded-xs text-xs"
            >
              {suspendUser.isPending ? <Spinner className="h-3.5 w-3.5 mr-1.5" /> : <Ban className="h-3.5 w-3.5 mr-1.5" />}
              {permanentDeactivate ? 'Deactivate Account & Revoke Sessions' : 'Suspend Account & Revoke Sessions'}
            </Button>
          </div>
        ) : null}

        {isSuspendedOrInactive && canRestore ? (
          <div className="pt-2 border-t border-border">
            <Button
              type="button"
              size="sm"
              disabled={restoreUser.isPending}
              onClick={() => void runAction('Account access restored', () => restoreUser.mutateAsync({ userId: profile.user.id, reason: reason.trim() }))}
              className="rounded-xs text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
              Restore Account Access
            </Button>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
          {canRestore ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={unlockUser.isPending}
              onClick={() => void runAction('Login failure lockout cleared', () => unlockUser.mutateAsync({ userId: profile.user.id, reason: reason.trim() }))}
              className="rounded-xs text-xs"
            >
              <Unlock className="h-3.5 w-3.5 mr-1.5" />
              Clear Login Lockout
            </Button>
          ) : null}
          {canSuspend ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={forcePasswordReset.isPending}
              onClick={() =>
                void runAction('User flagged for mandatory password reset', () =>
                  forcePasswordReset.mutateAsync({ userId: profile.user.id, reason: reason.trim() }),
                )
              }
              className="rounded-xs text-xs"
            >
              <KeyRound className="h-3.5 w-3.5 mr-1.5" />
              Force Password Reset
            </Button>
          ) : null}
          {canRevoke ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={revokeAllUserSessions.isPending}
              onClick={() =>
                void runAction('All active user sessions terminated', () =>
                  revokeAllUserSessions.mutateAsync({ userId: profile.user.id, reason: reason.trim() }),
                )
              }
              className="rounded-xs text-xs text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5 mr-1.5" />
              Revoke All Sessions ({profile.activeSessions.length})
            </Button>
          ) : null}
          {canBlockIp && (profile.user.currentIp || profile.user.lastKnownIp) ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onBlockCurrentIp((profile.user.currentIp || profile.user.lastKnownIp)!)}
              className="rounded-xs text-xs text-rose-600"
            >
              <ShieldAlert className="h-3.5 w-3.5 mr-1.5" />
              Block Current IP
            </Button>
          ) : null}
        </div>
      </div>

      {/* Restriction Audit History */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Restriction & Recovery Audit Ledger
        </h4>
        {profile.restrictions.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3">No account restriction actions recorded.</p>
        ) : (
          <div className="divide-y divide-border border border-border rounded-xs">
            {profile.restrictions.map((item) => (
              <div key={item.id} className="p-2.5 text-xs flex items-start justify-between gap-2">
                <div>
                  <span className="font-semibold text-xs text-foreground">{formatSecurityActionLabel(item.action)}</span>
                  <p className="text-muted-foreground mt-0.5">{item.reason}</p>
                </div>
                <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                  {formatSecurityTimestamp(item.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
