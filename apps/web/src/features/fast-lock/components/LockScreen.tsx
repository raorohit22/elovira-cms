/**
 * @fileoverview Full-Screen Enterprise Fast Lock Overlay Interface
 * @module features/fast-lock/components/LockScreen
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Building2,
  KeyRound,
  Keyboard,
  Lock,
  LogOut,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Spinner,
  toast,
} from '@elovira/ui';
import { useAuthStore } from '@/store/auth';
import { formatUserRolesLabel } from '@/lib/role-display';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useFastLockStore } from '@/store/fast-lock';
import type { ApiError } from '@/lib/api-client';
import logo from '@/assets/img/logo.svg';
import logoWhite from '@/assets/img/logo-white.svg';
import { useLayoutStore } from '@/store/layout';
import { useRecoverSessionMutation, useVerifyPinMutation } from '../hooks/useFastLock';
import { PinInput } from './PinInput';
import { UnlockStatus } from './UnlockStatus';

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .map((part) => part[0] || '')
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U'
  );
}

function formatLockReason(reason: string | null): string {
  switch (reason) {
    case 'INACTIVITY':
      return 'Locked automatically due to inactivity';
    case 'TAB_HIDDEN':
      return 'Locked when browser tab became hidden';
    case 'WORKSTATION_SLEEP':
      return 'Locked after workstation sleep or idle pause';
    case 'SHORTCUT':
      return 'Locked via quick keyboard shortcut';
    default:
      return 'Workstation locked for patient privacy';
  }
}

export const LockScreen: React.FC = () => {
  const navigate = useNavigate();
  const authUser = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { branding } = useEnterpriseContext();
  const resolvedTheme = useLayoutStore((s) => s.resolvedTheme);

  const status = useFastLockStore((s) => s.status);
  const lockReason = useFastLockStore((s) => s.lockReason);
  const retryAfterSeconds = useFastLockStore((s) => s.retryAfterSeconds);
  const isPinLockedOut = useFastLockStore((s) => s.isPinLockedOut);
  const setRetryCountdown = useFastLockStore((s) => s.setRetryCountdown);

  const verifyPin = useVerifyPinMutation();
  const recoverSession = useRecoverSessionMutation();

  const [now, setNow] = useState(() => new Date());
  const [pin, setPin] = useState('');
  const [showKeypad, setShowKeypad] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [password, setPassword] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState<number | undefined>(
    status?.remainingAttempts,
  );

  useEffect(() => {
    const clockTimer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    if (retryAfterSeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      const current = useFastLockStore.getState().retryAfterSeconds;
      if (current > 0) {
        setRetryCountdown(current - 1);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryAfterSeconds, setRetryCountdown]);

  const displayName = status?.displayUser.fullName || authUser?.fullName || authUser?.email || 'Clinic User';
  const roleLabel =
    (status?.displayUser.roleLabel && formatUserRolesLabel({ roles: [status.displayUser.roleLabel] }, '')) ||
    formatUserRolesLabel(authUser, 'Authorized Staff');
  const orgName = status?.displayUser.tenantName || authUser?.tenantId || branding.appTitle;
  const avatarUrl = status?.displayUser.avatarUrl || '';

  const timeFormatted = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);
  const dateFormatted = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now);

  const handlePinUnlock = async (candidatePin = pin) => {
    if (verifyPin.isPending || retryAfterSeconds > 0 || isPinLockedOut) return;
    if (!/^\d{6}$/.test(candidatePin)) {
      setErrorMsg('Enter your 6-digit PIN.');
      return;
    }

    setErrorMsg(null);
    try {
      await verifyPin.mutateAsync(candidatePin);
      setPin('');
      toast.success('Session unlocked');
    } catch (err: unknown) {
      const apiErr = err as ApiError;
      setPin('');
      if (typeof apiErr.remainingAttempts === 'number') {
        setRemainingAttempts(apiErr.remainingAttempts);
      }
      const rawMsg = Array.isArray(apiErr?.message) ? apiErr.message.join(', ') : apiErr?.message;
      setErrorMsg(rawMsg || 'Unable to verify PIN');
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (recoverSession.isPending) return;
    setErrorMsg(null);

    if (!password) {
      setErrorMsg('Enter your primary account password.');
      return;
    }
    if (newPin && newPin !== confirmPin) {
      setErrorMsg('New PIN confirmation does not match.');
      return;
    }

    try {
      await recoverSession.mutateAsync({
        password,
        newPin: newPin || undefined,
        confirmPin: newPin ? confirmPin : undefined,
      });
      toast.success(newPin ? 'Session unlocked and Fast Lock PIN updated' : 'Session unlocked');
    } catch (err: unknown) {
      const apiErr = err as ApiError;
      const rawMsg = Array.isArray(apiErr?.message) ? apiErr.message.join(', ') : apiErr?.message;
      setErrorMsg(rawMsg || 'Password recovery failed');
    }
  };

  const handleSwitchAccount = async () => {
    await logout();
    navigate('/login-cover', { replace: true });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Locked Workstation Session"
      className="fixed inset-0 z-[9999] flex flex-col justify-between overflow-y-auto bg-gradient-to-br from-slate-100 via-background to-slate-200 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 sm:p-8"
    >
      {/* Top Bar: Branding & Clock */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={resolvedTheme === 'dark' ? (branding.logoDarkUrl || logoWhite) : (branding.logoUrl || logo)}
            alt={branding.appTitle}
            className="h-8"
          />
          <Badge variant="outline" className="hidden sm:inline-flex gap-1 text-[11px] rounded-xs">
            <ShieldCheck className="h-3 w-3 text-primary" />
            Protected Session
          </Badge>
        </div>

        <div className="text-right">
          <p className="text-lg font-bold tracking-tight text-foreground leading-none">{timeFormatted}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{dateFormatted}</p>
        </div>
      </div>

      {/* Center Lock Card */}
      <div className="mx-auto my-6 w-full max-w-md">
        <Card className="border border-border bg-card shadow-lg rounded-xs">
          <CardContent className="p-6 sm:p-7 space-y-5">
            <div className="flex flex-col items-center text-center space-y-2.5">
              <div className="relative">
                <Avatar className="h-16 w-16 border-2 border-primary/30 shadow-xs">
                  {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
                  <AvatarFallback className="bg-primary text-primary-foreground text-base font-bold">
                    {getInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs ring-2 ring-card">
                  <Lock className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="space-y-1">
                <h1 className="text-lg font-bold text-foreground">{displayName}</h1>
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <Badge variant="secondary" className="text-[11px] rounded-xs font-medium">
                    {roleLabel}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-primary" />
                    {orgName}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground">{formatLockReason(lockReason)}</p>
            </div>

            <UnlockStatus
              errorMessage={errorMsg}
              retryAfterSeconds={retryAfterSeconds}
              remainingAttempts={remainingAttempts}
              isPinLockedOut={isPinLockedOut}
              onUseRecovery={() => {
                setRecoveryMode(true);
                setErrorMsg(null);
              }}
            />

            {!recoveryMode ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handlePinUnlock();
                }}
                className="space-y-4"
              >
                <div className="space-y-2 text-center">
                  <Label className="text-xs font-semibold text-foreground block">
                    Enter 6-Digit Fast Lock PIN
                  </Label>
                  <PinInput
                    id="lock-screen-pin"
                    value={pin}
                    onChange={(v) => {
                      setPin(v);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    onComplete={(completed) => void handlePinUnlock(completed)}
                    disabled={verifyPin.isPending || retryAfterSeconds > 0 || isPinLockedOut}
                    autoFocus
                    hasError={Boolean(errorMsg)}
                    showKeypad={showKeypad}
                    label="Unlock 6-digit PIN"
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setShowKeypad((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <Keyboard className="h-3.5 w-3.5" />
                    {showKeypad ? 'Hide Keypad' : 'Touch Keypad'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryMode(true);
                      setErrorMsg(null);
                    }}
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline cursor-pointer"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Unlock with Password
                  </button>
                </div>

                <Button
                  type="submit"
                  disabled={verifyPin.isPending || retryAfterSeconds > 0 || isPinLockedOut || pin.length !== 6}
                  className="w-full h-10 bg-primary text-white font-semibold rounded-xs"
                >
                  {verifyPin.isPending ? (
                    <>
                      <Spinner className="h-4 w-4 mr-2" />
                      Verifying PIN...
                    </>
                  ) : (
                    <>
                      <Unlock className="h-4 w-4 mr-2" />
                      Unlock Workstation
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRecoverySubmit} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="recovery-password" className="text-xs font-semibold">
                    Account Password
                  </Label>
                  <Input
                    id="recovery-password"
                    type="password"
                    autoFocus
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Enter primary account password"
                    className="h-9 text-xs rounded-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Reset Fast Lock PIN (Optional)
                  </Label>
                  <PinInput
                    id="recovery-new-pin"
                    value={newPin}
                    onChange={setNewPin}
                    label="Optional new 6-digit PIN"
                  />
                </div>

                {newPin.length > 0 ? (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      Confirm New PIN
                    </Label>
                    <PinInput
                      id="recovery-confirm-pin"
                      value={confirmPin}
                      onChange={setConfirmPin}
                      label="Confirm new 6-digit PIN"
                    />
                  </div>
                ) : null}

                <div className="flex gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setRecoveryMode(false);
                      setErrorMsg(null);
                    }}
                    disabled={recoverSession.isPending}
                    className="flex-1 h-9 text-xs rounded-xs"
                  >
                    Back to PIN
                  </Button>
                  <Button
                    type="submit"
                    disabled={recoverSession.isPending}
                    className="flex-1 h-9 text-xs bg-primary text-white rounded-xs"
                  >
                    {recoverSession.isPending ? <Spinner className="h-3.5 w-3.5 mr-1.5" /> : null}
                    Verify &amp; Unlock
                  </Button>
                </div>
              </form>
            )}

            <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
              <span className="text-[11px] text-muted-foreground truncate max-w-[200px]">
                {status?.displayUser.email || authUser?.email}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void handleSwitchAccount()}
                className="h-7 px-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <LogOut className="h-3.5 w-3.5 mr-1" />
                Logout / Switch
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Notice */}
      <div className="text-center text-[11px] text-muted-foreground">
        {branding.appTitle} — Server-verified session lock protects patient records while your session stays active.
      </div>
    </div>
  );
};
