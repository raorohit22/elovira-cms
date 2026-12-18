/**
 * @fileoverview Global Topbar Fast Lock Trigger Button
 * @module features/fast-lock/components/FastLockButton
 */

import React from 'react';
import { Lock } from 'lucide-react';
import { Button, toast } from '@elovira/ui';
import { useFastLockStore } from '@/store/fast-lock';
import { useLockSessionMutation } from '../hooks/useFastLock';

function getFastLockShortcutLabel(): string {
  if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform)) {
    return 'Cmd+Shift+L';
  }
  return 'Ctrl+Shift+L';
}

export const FastLockButton: React.FC = () => {
  const status = useFastLockStore((s) => s.status);
  const openSetupDialog = useFastLockStore((s) => s.openSetupDialog);
  const lockSession = useLockSessionMutation();
  const shortcut = getFastLockShortcutLabel();

  const handleLockClick = async () => {
    if (!status?.isEnabled) {
      openSetupDialog(true);
      return;
    }
    try {
      await lockSession.mutateAsync('MANUAL');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      toast.error(msg || 'Unable to lock session right now');
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={lockSession.isPending}
      onClick={() => void handleLockClick()}
      aria-label="Lock Screen"
      data-title={`Lock Screen (${shortcut})`}
      className="border border-[var(--topbar-border)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-fg)]/10 hover:text-[var(--topbar-fg)] transition-colors"
    >
      <Lock className="h-4 w-4" />
    </Button>
  );
};
