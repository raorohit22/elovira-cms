/**
 * @fileoverview Global Fast Lock Runtime Coordinator (Hotkeys, Auto-Lock & Cross-Tab Sync)
 * @module features/fast-lock/hooks/useFastLockRuntime
 */

import { useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@elovira/ui';
import { useAuthStore } from '@/store/auth';
import { useFastLockStore } from '@/store/fast-lock';
import { fastLockApi } from '../services/fast-lock-api';
import type { FastLockReason } from '../types/fast-lock';
import { broadcastFastLockEvent, subscribeFastLockSync } from '../utils/fast-lock-sync';
import { FAST_LOCK_QUERY_KEYS, useFastLockStatusQuery, useLockSessionMutation } from './useFastLock';

function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

export function useFastLockRuntime(enabled: boolean): void {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.user?.id);

  const status = useFastLockStore((s) => s.status);
  const isLocked = useFastLockStore((s) => s.isLocked);
  const setLockedImmediate = useFastLockStore((s) => s.setLockedImmediate);
  const applyServerStatus = useFastLockStore((s) => s.applyServerStatus);
  const openSetupDialog = useFastLockStore((s) => s.openSetupDialog);
  const resetFastLockState = useFastLockStore((s) => s.resetFastLockState);

  const lockMutation = useLockSessionMutation();
  const lockMutateAsyncRef = useRef(lockMutation.mutateAsync);
  useEffect(() => {
    lockMutateAsyncRef.current = lockMutation.mutateAsync;
  }, [lockMutation.mutateAsync]);

  const active = Boolean(enabled && isAuthenticated && userId);
  useFastLockStatusQuery(active);

  const lastActivityRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);
  const lockInFlightRef = useRef<boolean>(false);

  const triggerLock = useCallback(
    async (reason: FastLockReason) => {
      if (!active || lockInFlightRef.current || useFastLockStore.getState().isLocked) return;
      const currentStatus = useFastLockStore.getState().status;
      if (!currentStatus?.isEnabled) {
        if (reason === 'SHORTCUT' || reason === 'MANUAL') {
          openSetupDialog(true);
        }
        return;
      }

      lockInFlightRef.current = true;
      try {
        await lockMutateAsyncRef.current(reason);
      } catch {
        if (reason === 'TAB_HIDDEN') {
          setLockedImmediate(true, reason);
        }
      } finally {
        lockInFlightRef.current = false;
      }
    },
    [active, openSetupDialog, setLockedImmediate],
  );

  // Global keyboard shortcut: Ctrl+Shift+L (Windows/Linux) or Cmd+Shift+L (macOS)
  useEffect(() => {
    if (!active) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (useFastLockStore.getState().isLocked) return;
      const modifier = event.ctrlKey || event.metaKey;
      if (!modifier || !event.shiftKey || event.altKey) return;
      if (event.key.toLowerCase() !== 'l') return;
      if (isEditableEventTarget(event.target)) return;

      event.preventDefault();
      event.stopPropagation();
      void triggerLock('SHORTCUT');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, triggerLock]);

  // Cross-tab & multi-window synchronization
  useEffect(() => {
    if (!active || !userId) return undefined;

    return subscribeFastLockSync((msg) => {
      if (msg.userId !== userId) return;

      if (msg.type === 'LOCKED') {
        setLockedImmediate(true, msg.lockReason || 'MANUAL');
        void qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.status });
        return;
      }

      if (msg.type === 'UNLOCKED') {
        setLockedImmediate(false, null);
        void fastLockApi
          .getStatus()
          .then((fresh) => {
            applyServerStatus(fresh);
            qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, fresh);
            if (!fresh.isLocked) {
              void qc.invalidateQueries();
            }
          })
          .catch(() => undefined);
        return;
      }

      if (msg.type === 'STATUS_CHANGED') {
        void qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.status });
        void qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.policy });
        void qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.audit });
        return;
      }

      if (msg.type === 'LOGOUT') {
        resetFastLockState();
        qc.clear();
        useAuthStore.setState({
          user: null,
          accessToken: null,
          availableTenants: [],
          isAuthenticated: false,
          isLoading: false,
        });
        navigate('/login-cover', { replace: true });
      }
    });
  }, [active, userId, qc, navigate, setLockedImmediate, applyServerStatus, resetFastLockState]);

  // Activity tracking, inactivity timeout, sleep-wake jump detection & tab-hidden lock
  useEffect(() => {
    if (!active || !status?.isEnabled) return undefined;

    const initialNow = Date.now();
    lastActivityRef.current = initialNow;
    lastTickRef.current = initialNow;

    const recordActivity = () => {
      if (!useFastLockStore.getState().isLocked) {
        lastActivityRef.current = Date.now();
      }
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'mousedown',
      'touchstart',
      'scroll',
    ];
    for (const evt of activityEvents) {
      window.addEventListener(evt, recordActivity, { passive: true });
    }

    const syncFromServer = () => {
      void fastLockApi
        .getStatus()
        .then((fresh) => {
          const prevLocked = useFastLockStore.getState().isLocked;
          applyServerStatus(fresh);
          qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, fresh);
          if (!prevLocked && fresh.isLocked && userId) {
            broadcastFastLockEvent('LOCKED', userId, { lockReason: fresh.lockReason });
          }
        })
        .catch(() => undefined);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (status.effectiveLockOnTabHidden && !useFastLockStore.getState().isLocked) {
          void triggerLock('TAB_HIDDEN');
        }
      } else if (document.visibilityState === 'visible') {
        const elapsedSinceTick = Date.now() - lastTickRef.current;
        const timeoutMs = (status.effectiveInactivityMinutes || 0) * 60_000;
        if (timeoutMs > 0 && elapsedSinceTick > timeoutMs && !useFastLockStore.getState().isLocked) {
          void triggerLock('WORKSTATION_SLEEP');
        } else {
          syncFromServer();
        }
      }
    };

    const handleWindowFocus = () => {
      syncFromServer();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    const idleInterval = window.setInterval(() => {
      const now = Date.now();
      const timeoutMs = (status.effectiveInactivityMinutes || 0) * 60_000;
      const tickJumpMs = now - lastTickRef.current;
      lastTickRef.current = now;

      if (useFastLockStore.getState().isLocked || timeoutMs <= 0) return;

      if (tickJumpMs > Math.max(timeoutMs, 60_000)) {
        void triggerLock('WORKSTATION_SLEEP');
        return;
      }

      if (now - lastActivityRef.current >= timeoutMs) {
        toast.info('Session locked due to inactivity');
        void triggerLock('INACTIVITY');
      }
    }, 10_000);

    return () => {
      window.clearInterval(idleInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
      for (const evt of activityEvents) {
        window.removeEventListener(evt, recordActivity);
      }
    };
  }, [
    active,
    status?.isEnabled,
    status?.effectiveInactivityMinutes,
    status?.effectiveLockOnTabHidden,
    userId,
    isLocked,
    triggerLock,
    applyServerStatus,
    qc,
  ]);
}
