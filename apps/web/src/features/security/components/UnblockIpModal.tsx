/**
 * @fileoverview Audited Unblock IP Dialog Requiring Administrative Justification
 * @module features/security/components/UnblockIpModal
 */

import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button, Input, Label, Modal, Spinner, toast } from '@elovira/ui';
import { useSecurityMutations } from '../hooks/useSecurityCenter';
import type { IpRuleItem } from '../types/security';

const UnblockIpForm: React.FC<{
  rule: IpRuleItem;
  onClose: () => void;
}> = ({ rule, onClose }) => {
  const { unblockIpRule } = useSecurityMutations();
  const [reason, setReason] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    try {
      await unblockIpRule.mutateAsync({ id: rule.id, reason: reason.trim() });
      toast.success(`Unblocked ${rule.cidr}`);
      onClose();
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Failed to unblock IP rule');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Removing active block on <code className="font-mono font-semibold text-foreground">{rule.cidr}</code>. This
        action is recorded with your administrator ID and timestamp.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="unblock-reason" className="text-xs font-semibold">
          Unblock Reason <span className="text-rose-500">*</span>
        </Label>
        <Input
          id="unblock-reason"
          required
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Verified clinic branch ISP failover IP"
          className="h-9 text-xs rounded-xs"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-border">
        <Button type="button" variant="outline" size="sm" onClick={onClose} className="rounded-xs text-xs">
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={!reason.trim() || unblockIpRule.isPending} className="rounded-xs text-xs">
          {unblockIpRule.isPending ? <Spinner className="h-3.5 w-3.5 mr-1.5" /> : <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />}
          Unblock IP Rule
        </Button>
      </div>
    </form>
  );
};

export const UnblockIpModal: React.FC<{
  rule: IpRuleItem | null;
  onClose: () => void;
}> = ({ rule, onClose }) => (
  <Modal isOpen={Boolean(rule)} onClose={onClose} title="Unblock IP Address / Cancel Block" className="sm:max-w-md">
    {rule ? <UnblockIpForm key={rule.id} rule={rule} onClose={onClose} /> : null}
  </Modal>
);
