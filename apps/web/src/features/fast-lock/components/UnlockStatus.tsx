/**
 * @fileoverview Unlock Attempt & Lockout Countdown Feedback Component
 * @module features/fast-lock/components/UnlockStatus
 */

import React from 'react';
import { AlertTriangle, Clock, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription } from '@elovira/ui';

export interface UnlockStatusProps {
  errorMessage: string | null;
  retryAfterSeconds: number;
  remainingAttempts?: number;
  isPinLockedOut?: boolean;
  onUseRecovery?: () => void;
}

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s` : `${secs}s`;
}

export const UnlockStatus: React.FC<UnlockStatusProps> = ({
  errorMessage,
  retryAfterSeconds,
  remainingAttempts,
  isPinLockedOut = false,
  onUseRecovery,
}) => {
  if (!errorMessage && retryAfterSeconds <= 0 && !isPinLockedOut) {
    return null;
  }

  return (
    <Alert
      variant={isPinLockedOut || errorMessage ? 'destructive' : 'default'}
      className="rounded-xs py-2.5 px-3 text-left"
    >
      {isPinLockedOut ? (
        <ShieldAlert className="h-4 w-4 shrink-0" />
      ) : retryAfterSeconds > 0 ? (
        <Clock className="h-4 w-4 shrink-0" />
      ) : (
        <AlertTriangle className="h-4 w-4 shrink-0" />
      )}
      <AlertDescription className="text-xs space-y-1">
        {errorMessage ? <p className="font-medium leading-snug">{errorMessage}</p> : null}
        {retryAfterSeconds > 0 ? (
          <p className="text-[11px] opacity-90">
            PIN entry paused for <span className="font-mono font-semibold">{formatSeconds(retryAfterSeconds)}</span>.
            {typeof remainingAttempts === 'number' && !isPinLockedOut
              ? ` (${remainingAttempts} attempts remaining)`
              : ''}
          </p>
        ) : typeof remainingAttempts === 'number' && remainingAttempts > 0 && errorMessage ? (
          <p className="text-[11px] opacity-90">{remainingAttempts} attempt(s) remaining before lockout.</p>
        ) : null}
        {isPinLockedOut && onUseRecovery ? (
          <button
            type="button"
            onClick={onUseRecovery}
            className="text-[11px] underline font-semibold hover:opacity-80 cursor-pointer"
          >
            Unlock now using your account password
          </button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
};
