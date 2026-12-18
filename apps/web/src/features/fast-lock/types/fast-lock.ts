/**
 * @fileoverview Frontend Fast Lock & 6-Digit PIN Type Definitions
 * @module features/fast-lock/types/fast-lock
 */

export type FastLockReason =
  | 'MANUAL'
  | 'SHORTCUT'
  | 'INACTIVITY'
  | 'TAB_HIDDEN'
  | 'WORKSTATION_SLEEP';

export interface FastLockPolicy {
  tenantId: string;
  enforceFastLock: boolean;
  defaultInactivityMinutes: number;
  maxInactivityMinutes: number;
  allowUserOverride: boolean;
  allowDisableAutoLock: boolean;
  requireLockOnTabHidden: boolean;
  maxPinAttempts: number;
  pinLockoutMinutes: number;
}

export interface FastLockDisplayUser {
  id: string;
  fullName: string;
  email: string;
  roleLabel: string;
  tenantId: string;
  tenantName: string;
  avatarUrl: string;
}

export interface FastLockPublicStatus {
  hasPin: boolean;
  isEnabled: boolean;
  isLocked: boolean;
  lockedAt: string | null;
  lockReason: string | null;
  inactivityTimeoutMinutes: number | null;
  effectiveInactivityMinutes: number;
  lockOnTabHidden: boolean;
  effectiveLockOnTabHidden: boolean;
  failedAttempts: number;
  remainingAttempts: number;
  retryAfterSeconds: number;
  isPinLockedOut: boolean;
  pinUpdatedAt: string | null;
  policy: FastLockPolicy;
  displayUser: FastLockDisplayUser;
}

export interface FastLockUnlockResponse {
  unlocked: boolean;
  status: FastLockPublicStatus;
}

export interface FastLockAuditEntry {
  id: string;
  action: string;
  actorId: string;
  resourceId: string | null;
  tenantId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface SetupFastLockPayload {
  pin: string;
  confirmPin: string;
  currentPassword: string;
  inactivityTimeoutMinutes?: number;
  lockOnTabHidden?: boolean;
}

export interface ChangeFastLockPinPayload {
  currentPin?: string;
  currentPassword?: string;
  newPin: string;
  confirmPin: string;
}

export interface RecoverFastLockPayload {
  password: string;
  newPin?: string;
  confirmPin?: string;
  disablePinAfterUnlock?: boolean;
}

export type FastLockSyncEventType = 'LOCKED' | 'UNLOCKED' | 'LOGOUT' | 'STATUS_CHANGED';

export interface FastLockSyncMessage {
  type: FastLockSyncEventType;
  userId: string;
  tenantId?: string;
  lockReason?: string | null;
  senderTabId: string;
  timestamp: number;
}
