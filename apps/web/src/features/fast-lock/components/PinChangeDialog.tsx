/**
 * @fileoverview Dialog for Rotating Existing 6-Digit Fast Lock PIN
 * @module features/fast-lock/components/PinChangeDialog
 */

import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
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
import { useChangePinMutation } from '../hooks/useFastLock';
import { PinInput } from './PinInput';

export interface PinChangeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PinChangeDialog: React.FC<PinChangeDialogProps> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md rounded-xs">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-base">
          <KeyRound className="h-4 w-4 text-primary" />
          Change 6-Digit Fast Lock PIN
        </DialogTitle>
        <DialogDescription className="text-xs">
          Recent PINs cannot be reused. Verify with your current PIN or account password.
        </DialogDescription>
      </DialogHeader>
      {open ? <PinChangeForm onClose={() => onOpenChange(false)} /> : null}
    </DialogContent>
  </Dialog>
);

const PinChangeForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const changePin = useChangePinMutation();
  const [verifyByPassword, setVerifyByPassword] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!verifyByPassword && !/^\d{6}$/.test(currentPin)) {
      setError('Enter your current 6-digit PIN or switch to password verification.');
      return;
    }
    if (verifyByPassword && !currentPassword) {
      setError('Enter your current account password.');
      return;
    }
    if (!/^\d{6}$/.test(newPin)) {
      setError('New PIN must be exactly 6 numeric digits.');
      return;
    }
    if (newPin !== confirmPin) {
      setError('New PIN and confirmation do not match.');
      return;
    }

    try {
      await changePin.mutateAsync({
        currentPin: verifyByPassword ? undefined : currentPin,
        currentPassword: verifyByPassword ? currentPassword : undefined,
        newPin,
        confirmPin,
      });
      toast.success('Fast Lock PIN updated');
      onClose();
    } catch (err: unknown) {
      const msg = (err as { message?: string | string[] })?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to update PIN');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold">
            {verifyByPassword ? 'Current Account Password' : 'Current 6-Digit PIN'}
          </Label>
          <button
            type="button"
            onClick={() => {
              setVerifyByPassword((prev) => !prev);
              setError(null);
            }}
            className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
          >
            {verifyByPassword ? 'Use current PIN instead' : 'Use password instead'}
          </button>
        </div>

        {verifyByPassword ? (
          <Input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter account password"
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
        ) : (
          <PinInput
            id="change-current-pin"
            value={currentPin}
            onChange={(v) => {
              setCurrentPin(v);
              if (error) setError(null);
            }}
            autoFocus
            label="Current 6-digit PIN"
          />
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold">New 6-Digit PIN</Label>
        <PinInput
          id="change-new-pin"
          value={newPin}
          onChange={(v) => {
            setNewPin(v);
            if (error) setError(null);
          }}
          hasError={Boolean(error)}
          label="New 6-digit PIN"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold">Confirm New PIN</Label>
        <PinInput
          id="change-confirm-pin"
          value={confirmPin}
          onChange={(v) => {
            setConfirmPin(v);
            if (error) setError(null);
          }}
          hasError={Boolean(error)}
          label="Confirm new 6-digit PIN"
        />
      </div>

      {error ? <p className="text-xs font-medium text-rose-500">{error}</p> : null}

      <DialogFooter className="pt-2">
        <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={changePin.isPending}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={changePin.isPending} className="bg-primary text-white">
          {changePin.isPending ? <Spinner className="h-3.5 w-3.5 mr-1.5" /> : null}
          Save New PIN
        </Button>
      </DialogFooter>
    </form>
  );
};
