/**
 * @fileoverview Dialog for Initial 6-Digit Fast Lock PIN Creation
 * @module features/fast-lock/components/PinSetupDialog
 */

import React, { useState } from 'react';
import { Lock } from 'lucide-react';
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
  Spinner,
  toast,
} from '@elovira/ui';
import { useLockSessionMutation, useSetupPinMutation } from '../hooks/useFastLock';
import { PinInput } from './PinInput';

export interface PinSetupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lockAfterSetup?: boolean;
}

export const PinSetupDialog: React.FC<PinSetupDialogProps> = ({
  open,
  onOpenChange,
  lockAfterSetup = false,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md rounded-xs">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-base">
          <Lock className="h-4 w-4 text-primary" />
          Set Up 6-Digit Fast Lock PIN
        </DialogTitle>
        <DialogDescription className="text-xs">
          Create a 6-digit quick unlock PIN for stepping away without closing your active clinic session.
        </DialogDescription>
      </DialogHeader>
      {open ? (
        <PinSetupForm
          lockAfterSetup={lockAfterSetup}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </DialogContent>
  </Dialog>
);

const PinSetupForm: React.FC<{ lockAfterSetup: boolean; onClose: () => void }> = ({
  lockAfterSetup,
  onClose,
}) => {
  const setupPin = useSetupPinMutation();
  const lockSession = useLockSessionMutation();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isPending = setupPin.isPending || lockSession.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(pin)) {
      setError('Enter a valid 6-digit numeric PIN.');
      return;
    }
    if (pin !== confirmPin) {
      setError('PIN confirmation does not match.');
      return;
    }
    if (!currentPassword) {
      setError('Enter your current account password to confirm setup.');
      return;
    }

    try {
      await setupPin.mutateAsync({ pin, confirmPin, currentPassword });
      if (lockAfterSetup) {
        await lockSession.mutateAsync('MANUAL');
        toast.success('Fast Lock PIN enabled and workstation locked');
      } else {
        toast.success('Fast Lock PIN enabled');
      }
      onClose();
    } catch (err: unknown) {
      const msg = (err as { message?: string | string[] })?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to configure Fast Lock PIN');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold">New 6-Digit PIN</Label>
        <PinInput
          id="setup-fast-lock-pin"
          value={pin}
          onChange={(v) => {
            setPin(v);
            if (error) setError(null);
          }}
          autoFocus
          hasError={Boolean(error)}
          label="New 6-digit PIN"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold">Confirm 6-Digit PIN</Label>
        <PinInput
          id="setup-fast-lock-confirm"
          value={confirmPin}
          onChange={(v) => {
            setConfirmPin(v);
            if (error) setError(null);
          }}
          hasError={Boolean(error)}
          label="Confirm 6-digit PIN"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="setup-pin-password" className="text-xs font-semibold">
          Current Account Password
        </Label>
        <Input
          id="setup-pin-password"
          type="password"
          required
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Verify account password"
          className="h-9 text-xs rounded-xs"
        />
      </div>

      {error ? <p className="text-xs font-medium text-rose-500">{error}</p> : null}

      <DialogFooter className="pt-2">
        <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isPending} className="bg-primary text-white">
          {isPending ? <Spinner className="h-3.5 w-3.5 mr-1.5" /> : null}
          {lockAfterSetup ? 'Save PIN & Lock' : 'Enable Fast Lock'}
        </Button>
      </DialogFooter>
    </form>
  );
};
