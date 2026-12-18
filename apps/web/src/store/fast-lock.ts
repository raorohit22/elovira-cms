/**
 * @fileoverview Client-Side Fast Lock Reactive UI State Store
 * @module store/fast-lock
 * @description
 * Mirrors authoritative server lock status in memory so locked screens mask
 * clinical content immediately and synchronize across tabs without storing PINs
 * or trusting frontend lock state alone as a security boundary.
 */

import { create } from 'zustand';
import type { FastLockPublicStatus } from '@/features/fast-lock/types/fast-lock';

interface FastLockStoreState {
  status: FastLockPublicStatus | null;
  isLocked: boolean;
  lockReason: string | null;
  lockedAt: string | null;
  setupDialogOpen: boolean;
  lockAfterSetup: boolean;
  retryAfterSeconds: number;
  isPinLockedOut: boolean;

  applyServerStatus: (status: FastLockPublicStatus) => void;
  setLockedImmediate: (isLocked: boolean, lockReason?: string | null) => void;
  openSetupDialog: (lockAfterSetup?: boolean) => void;
  closeSetupDialog: () => void;
  setRetryCountdown: (seconds: number, isPinLockedOut?: boolean) => void;
  resetFastLockState: () => void;
}

export const useFastLockStore = create<FastLockStoreState>()((set) => ({
  status: null,
  isLocked: false,
  lockReason: null,
  lockedAt: null,
  setupDialogOpen: false,
  lockAfterSetup: false,
  retryAfterSeconds: 0,
  isPinLockedOut: false,

  applyServerStatus: (status) =>
    set({
      status,
      isLocked: Boolean(status.isLocked),
      lockReason: status.lockReason,
      lockedAt: status.lockedAt,
      retryAfterSeconds: status.retryAfterSeconds || 0,
      isPinLockedOut: Boolean(status.isPinLockedOut),
    }),

  setLockedImmediate: (isLocked, lockReason) =>
    set((state) => ({
      isLocked,
      lockReason: isLocked ? lockReason ?? state.lockReason ?? 'MANUAL' : null,
      lockedAt: isLocked ? state.lockedAt || new Date().toISOString() : null,
      status: state.status
        ? {
            ...state.status,
            isLocked,
            lockReason: isLocked ? lockReason ?? state.lockReason ?? 'MANUAL' : null,
            lockedAt: isLocked ? state.status.lockedAt || new Date().toISOString() : null,
          }
        : state.status,
    })),

  openSetupDialog: (lockAfterSetup = false) =>
    set({ setupDialogOpen: true, lockAfterSetup }),

  closeSetupDialog: () =>
    set({ setupDialogOpen: false, lockAfterSetup: false }),

  setRetryCountdown: (seconds, isPinLockedOut) =>
    set((state) => ({
      retryAfterSeconds: Math.max(0, seconds),
      isPinLockedOut: isPinLockedOut ?? state.isPinLockedOut,
    })),

  resetFastLockState: () =>
    set({
      status: null,
      isLocked: false,
      lockReason: null,
      lockedAt: null,
      setupDialogOpen: false,
      lockAfterSetup: false,
      retryAfterSeconds: 0,
      isPinLockedOut: false,
    }),
}));
