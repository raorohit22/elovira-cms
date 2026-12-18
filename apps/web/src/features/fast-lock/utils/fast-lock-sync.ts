/**
 * @fileoverview Cross-Tab / Multi-Window Fast Lock Synchronization Channel
 * @module features/fast-lock/utils/fast-lock-sync
 * @description
 * Coordinates lock, unlock, and logout events across all open tabs and browser
 * windows using BroadcastChannel with a localStorage `storage` event fallback.
 * Never transmits PINs, passwords, or raw bearer tokens across channels.
 */

import type { FastLockSyncEventType, FastLockSyncMessage } from '../types/fast-lock';

const CHANNEL_NAME = 'elovira-fast-lock';
const STORAGE_KEY = 'elovira:fast-lock:sync';

const TAB_ID =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `tab_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

export function getCurrentTabId(): string {
  return TAB_ID;
}

export function broadcastFastLockEvent(
  type: FastLockSyncEventType,
  userId: string,
  options?: { tenantId?: string; lockReason?: string | null },
): void {
  if (typeof window === 'undefined' || !userId) return;

  const message: FastLockSyncMessage = {
    type,
    userId,
    tenantId: options?.tenantId,
    lockReason: options?.lockReason ?? null,
    senderTabId: TAB_ID,
    timestamp: Date.now(),
  };

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channel.postMessage(message);
      channel.close();
    }
  } catch {
    // Fallback below handles storage propagation
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(message));
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

export function subscribeFastLockSync(
  onMessage: (message: FastLockSyncMessage) => void,
): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleIncoming = (raw: unknown) => {
    if (!raw || typeof raw !== 'object') return;
    const msg = raw as FastLockSyncMessage;
    if (!msg.type || !msg.userId || msg.senderTabId === TAB_ID) return;
    onMessage(msg);
  };

  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event) => handleIncoming(event.data);
    }
  } catch {
    channel = null;
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      handleIncoming(JSON.parse(event.newValue));
    } catch {
      // Ignore malformed payload
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener('storage', handleStorage);
    try {
      channel?.close();
    } catch {
      // Ignore close error
    }
  };
}
