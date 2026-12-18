/**
 * @fileoverview Organization-Wide Fast Lock Security Policy Admin Controls
 * @module features/fast-lock/components/OrgFastLockPolicyCard
 */

import React from 'react';
import { Shield } from 'lucide-react';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  Switch,
  toast,
} from '@elovira/ui';
import { useServerDraft } from '@/hooks/useServerDraft';
import { useUpdatePolicyMutation } from '../hooks/useFastLock';
import type { FastLockPolicy } from '../types/fast-lock';

const TIMEOUT_OPTIONS = [
  { value: '1', label: '1 Minute' },
  { value: '2', label: '2 Minutes' },
  { value: '5', label: '5 Minutes' },
  { value: '10', label: '10 Minutes' },
  { value: '15', label: '15 Minutes' },
  { value: '30', label: '30 Minutes' },
] as const;

export const OrgFastLockPolicyCard: React.FC<{ policy: FastLockPolicy }> = ({ policy }) => {
  const updatePolicy = useUpdatePolicyMutation();
  const [draft, setDraft] = useServerDraft(policy, policy);

  const handleSave = async () => {
    try {
      await updatePolicy.mutateAsync({
        enforceFastLock: draft.enforceFastLock,
        defaultInactivityMinutes: draft.defaultInactivityMinutes,
        maxInactivityMinutes: draft.maxInactivityMinutes,
        allowUserOverride: draft.allowUserOverride,
        allowDisableAutoLock: draft.allowDisableAutoLock,
        requireLockOnTabHidden: draft.requireLockOnTabHidden,
        maxPinAttempts: draft.maxPinAttempts,
        pinLockoutMinutes: draft.pinLockoutMinutes,
      });
      toast.success('Organization Fast Lock policy updated');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to update organization security policy');
    }
  };

  return (
    <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/70 dark:bg-slate-900/50 space-y-4">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary shrink-0" />
          <div>
            <h5 className="text-sm font-semibold text-foreground">Organization Fast Lock Policy</h5>
            <p className="text-[11px] text-muted-foreground">
              Enforce clinic-wide inactivity caps, failed-PIN lockouts, and workstation security defaults
            </p>
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          disabled={updatePolicy.isPending}
          onClick={() => void handleSave()}
          className="h-8 text-xs bg-primary text-white rounded-xs"
        >
          {updatePolicy.isPending ? <Spinner className="h-3.5 w-3.5 mr-1.5" /> : null}
          Save Policy
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Default Auto-Lock Timeout</Label>
          <Select
            value={String(draft.defaultInactivityMinutes)}
            onValueChange={(v) => setDraft((p) => ({ ...p, defaultInactivityMinutes: Number(v) }))}
          >
            <SelectTrigger className="h-9 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {draft.allowDisableAutoLock ? <SelectItem value="0">Disabled (Manual Lock Only)</SelectItem> : null}
              {TIMEOUT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Maximum Allowed Timeout Ceiling</Label>
          <Select
            value={String(draft.maxInactivityMinutes)}
            onValueChange={(v) => setDraft((p) => ({ ...p, maxInactivityMinutes: Number(v) }))}
          >
            <SelectTrigger className="h-9 text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIMEOUT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="policy-max-attempts" className="text-xs font-medium">Max Failed PIN Attempts</Label>
          <Input
            id="policy-max-attempts"
            type="number"
            min={3}
            max={10}
            value={draft.maxPinAttempts}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                maxPinAttempts: Math.min(10, Math.max(3, Number(e.target.value) || 5)),
              }))
            }
            className="h-9 text-xs rounded-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="policy-lockout-mins" className="text-xs font-medium">PIN Lockout Window (Minutes)</Label>
          <Input
            id="policy-lockout-mins"
            type="number"
            min={1}
            max={60}
            value={draft.pinLockoutMinutes}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                pinLockoutMinutes: Math.min(60, Math.max(1, Number(e.target.value) || 15)),
              }))
            }
            className="h-9 text-xs rounded-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <label className="flex items-center justify-between gap-2 p-2.5 border border-border rounded-xs bg-background">
          <span className="text-xs font-medium">Allow Staff Timeout Override</span>
          <Switch
            checked={draft.allowUserOverride}
            onCheckedChange={(allowUserOverride) => setDraft((p) => ({ ...p, allowUserOverride }))}
          />
        </label>

        <label className="flex items-center justify-between gap-2 p-2.5 border border-border rounded-xs bg-background">
          <span className="text-xs font-medium">Allow Staff to Disable Auto-Lock</span>
          <Switch
            checked={draft.allowDisableAutoLock}
            onCheckedChange={(allowDisableAutoLock) => setDraft((p) => ({ ...p, allowDisableAutoLock }))}
          />
        </label>

        <label className="flex items-center justify-between gap-2 p-2.5 border border-border rounded-xs bg-background">
          <span className="text-xs font-medium">Require Lock When Tab Hidden</span>
          <Switch
            checked={draft.requireLockOnTabHidden}
            onCheckedChange={(requireLockOnTabHidden) => setDraft((p) => ({ ...p, requireLockOnTabHidden }))}
          />
        </label>

        <label className="flex items-center justify-between gap-2 p-2.5 border border-border rounded-xs bg-background">
          <span className="text-xs font-medium">Require Fast Lock Setup Organization-Wide</span>
          <Switch
            checked={draft.enforceFastLock}
            onCheckedChange={(enforceFastLock) => setDraft((p) => ({ ...p, enforceFastLock }))}
          />
        </label>
      </div>
    </div>
  );
};
