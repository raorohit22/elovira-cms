/**
 * @fileoverview Profile Security Fast Lock PIN Management & Auto-Lock Preferences
 * @module features/fast-lock/components/FastLockSettings
 */

import React, { useState } from 'react';
import {
  History,
  KeyRound,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { AnimatedIcon } from '@elovira/ui/icons';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  StatusBadge,
  Switch,
  toast,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { useFastLockStore } from '@/store/fast-lock';
import {
  useDisablePinMutation,
  useFastLockAuditQuery,
  useFastLockStatusQuery,
  useUpdatePreferencesMutation,
} from '../hooks/useFastLock';
import { OrgFastLockPolicyCard } from './OrgFastLockPolicyCard';
import { PinChangeDialog } from './PinChangeDialog';
import { PinSetupDialog } from './PinSetupDialog';
import { formatSecurityActionLabel } from '@/lib/display-labels';

const INACTIVITY_OPTIONS = [
  { value: 1, label: '1 Minute' },
  { value: 2, label: '2 Minutes' },
  { value: 5, label: '5 Minutes' },
  { value: 10, label: '10 Minutes' },
  { value: 15, label: '15 Minutes' },
  { value: 30, label: '30 Minutes' },
] as const;

export const FastLockSettings: React.FC = () => {
  const { user, hasAnyPermission } = usePermissions();
  const storeStatus = useFastLockStore((s) => s.status);
  const { data: queryStatus, isLoading } = useFastLockStatusQuery();
  const status = queryStatus ?? storeStatus;
  const { data: auditEvents = [] } = useFastLockAuditQuery(true);
  const updatePrefs = useUpdatePreferencesMutation();
  const disablePin = useDisablePinMutation();

  const [setupOpen, setSetupOpen] = useState(false);
  const [changeOpen, setChangeOpen] = useState(false);
  const [disableOpen, setDisableOpen] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');

  const canManagePolicy = Boolean(
    user?.isSuperAdmin || hasAnyPermission(['settings:write', 'iam:roles:write', 'iam:write']),
  );

  const policy = status?.policy;
  const maxMinutes = policy?.maxInactivityMinutes ?? 30;
  const allowOverride = policy?.allowUserOverride ?? true;
  const allowDisable = policy?.allowDisableAutoLock ?? true;

  const handleTimeoutChange = async (value: string) => {
    try {
      await updatePrefs.mutateAsync({ inactivityTimeoutMinutes: Number(value) });
      toast.success('Auto-lock inactivity preference updated');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to update timeout preference');
    }
  };

  const handleTabHiddenToggle = async (checked: boolean) => {
    try {
      await updatePrefs.mutateAsync({ lockOnTabHidden: checked });
      toast.success(checked ? 'Tab-hidden auto-lock enabled' : 'Tab-hidden auto-lock disabled');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to update tab-hidden lock preference');
    }
  };

  const handleDisableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disablePassword) return;
    try {
      await disablePin.mutateAsync(disablePassword);
      setDisableOpen(false);
      setDisablePassword('');
      toast.success('Fast Lock PIN disabled');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Incorrect password');
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div data-icon-trigger="true" className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xs bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <AnimatedIcon name="security" size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Fast Lock PIN (6-Digit Quick Lock)
                </h5>
                {(!isLoading || status) && (
                  <StatusBadge status={status?.isEnabled ? 'Active' : 'Inactive'} />
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Lock active sessions instantly via header lock icon or Ctrl+Shift+L (Cmd+Shift+L on macOS).
              </p>
              {status?.pinUpdatedAt ? (
                <p className="text-[11px] text-muted-foreground mt-1">
                  PIN last updated: {new Date(status.pinUpdatedAt).toLocaleString()}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!status?.isEnabled ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setSetupOpen(true)}
                className="h-8 text-xs rounded-xs bg-primary text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                Set Up 6-Digit PIN
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setChangeOpen(true)}
                  className="h-8 text-xs rounded-xs"
                >
                  <KeyRound className="h-3.5 w-3.5 mr-1.5" />
                  Change PIN
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDisablePassword('');
                    setDisableOpen(true);
                  }}
                  className="h-8 text-xs rounded-xs text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                  Disable PIN
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Auto-Lock Preferences */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-foreground">Inactivity Auto-Lock Timeout</Label>
            <Select
              value={String(status?.effectiveInactivityMinutes ?? 5)}
              disabled={!allowOverride || updatePrefs.isPending}
              onValueChange={(v) => void handleTimeoutChange(v)}
            >
              <SelectTrigger className="h-9 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allowDisable ? <SelectItem value="0">Disabled (Manual Lock Only)</SelectItem> : null}
                {INACTIVITY_OPTIONS.filter((opt) => opt.value <= maxMinutes).map((opt) => (
                  <SelectItem key={opt.value} value={String(opt.value)}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground">
              {allowOverride
                ? `Enforced limit: up to ${maxMinutes} minutes by organization policy.`
                : 'Managed centrally by your clinic administrator.'}
            </p>
          </div>

          <div className="flex items-center justify-between p-3 border border-slate-200 dark:border-slate-800 rounded-xs">
            <div className="pr-2">
              <p className="text-xs font-semibold text-foreground">Lock When Tab Hidden</p>
              <p className="text-[11px] text-muted-foreground">
                {policy?.requireLockOnTabHidden
                  ? 'Required by organization security policy'
                  : 'Automatically lock session when switching away from browser tab'}
              </p>
            </div>
            <Switch
              checked={Boolean(status?.effectiveLockOnTabHidden)}
              disabled={Boolean(policy?.requireLockOnTabHidden) || updatePrefs.isPending}
              onCheckedChange={(checked) => void handleTabHiddenToggle(checked)}
            />
          </div>
        </div>

        {/* Recent Fast Lock Audit Trail */}
        {auditEvents.length > 0 ? (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <History className="h-3.5 w-3.5" />
              Recent Fast Lock Security Activity
            </div>
            <div className="max-h-36 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {auditEvents.slice(0, 6).map((evt) => (
                <div key={evt.id} className="py-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground">{formatSecurityActionLabel(evt.action)}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {new Date(evt.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {canManagePolicy && policy ? <OrgFastLockPolicyCard policy={policy} /> : null}

      <PinSetupDialog open={setupOpen} onOpenChange={setSetupOpen} />
      <PinChangeDialog open={changeOpen} onOpenChange={setChangeOpen} />

      <Dialog open={disableOpen} onOpenChange={setDisableOpen}>
        <DialogContent className="sm:max-w-md rounded-xs">
          <DialogHeader>
            <DialogTitle className="text-base">Disable Fast Lock PIN</DialogTitle>
            <DialogDescription className="text-xs">
              Enter your current account password to disable quick PIN session locking.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleDisableSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="disable-pin-password" className="text-xs font-semibold">
                Account Password
              </Label>
              <Input
                id="disable-pin-password"
                type="password"
                required
                autoFocus
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder="Confirm account password"
                className="h-9 text-xs rounded-xs"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setDisableOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive" size="sm" disabled={disablePin.isPending}>
                {disablePin.isPending ? <Spinner className="h-3.5 w-3.5 mr-1.5" /> : null}
                Disable Fast Lock
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
