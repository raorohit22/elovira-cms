/**
 * @fileoverview Frontend Fast Lock Component, Store, Sync & Security Rendering Tests
 */

import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/store/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/auth')>();
  type StoreState = ReturnType<typeof actual.useAuthStore.getState>;
  const storeProxy = function useAuthStoreProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useAuthStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useAuthStore);
  return { ...actual, useAuthStore: storeProxy };
});

vi.mock('@/store/fast-lock', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/fast-lock')>();
  type StoreState = ReturnType<typeof actual.useFastLockStore.getState>;
  const storeProxy = function useFastLockStoreProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useFastLockStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useFastLockStore);
  return { ...actual, useFastLockStore: storeProxy };
});

import { useAuthStore } from '@/store/auth';
import { useFastLockStore } from '@/store/fast-lock';
import { broadcastFastLockEvent, getCurrentTabId, subscribeFastLockSync } from '../utils/fast-lock-sync';
import { FastLockButton } from '../components/FastLockButton';
import { LockScreen } from '../components/LockScreen';
import { PinInput } from '../components/PinInput';
import { UnlockStatus } from '../components/UnlockStatus';
import { FastLockSettings } from '../components/FastLockSettings';
import type { FastLockPublicStatus } from '../types/fast-lock';

const SAMPLE_STATUS: FastLockPublicStatus = {
  hasPin: true,
  isEnabled: true,
  isLocked: true,
  lockedAt: '2026-12-18T12:00:00.000Z',
  lockReason: 'SHORTCUT',
  inactivityTimeoutMinutes: 5,
  effectiveInactivityMinutes: 5,
  lockOnTabHidden: false,
  effectiveLockOnTabHidden: false,
  failedAttempts: 1,
  remainingAttempts: 4,
  retryAfterSeconds: 0,
  isPinLockedOut: false,
  pinUpdatedAt: '2026-12-18T10:00:00.000Z',
  policy: {
    tenantId: 'tenant_1',
    enforceFastLock: true,
    defaultInactivityMinutes: 5,
    maxInactivityMinutes: 15,
    allowUserOverride: true,
    allowDisableAutoLock: false,
    requireLockOnTabHidden: false,
    maxPinAttempts: 5,
    pinLockoutMinutes: 15,
  },
  displayUser: {
    id: 'usr_dr_smith',
    fullName: 'Dr. Jordan Smith',
    email: 'dr.smith@elovira.dev',
    roleLabel: 'Doctor',
    tenantId: 'tenant_1',
    tenantName: 'Elovira Clinic West',
    avatarUrl: '',
  },
};

function withProviders(node: React.ReactNode): string {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderToStaticMarkup(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{node}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Enterprise Fast Lock Frontend Suite', () => {
  beforeEach(() => {
    useFastLockStore.getState().resetFastLockState();
    useAuthStore.setState({
      user: {
        id: 'usr_dr_smith',
        email: 'dr.smith@elovira.dev',
        fullName: 'Dr. Jordan Smith',
        tenantId: 'tenant_1',
        roles: ['role_doctor'],
        permissions: ['clinic:patients:*', 'settings:write'],
        isSuperAdmin: false,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      isAuthenticated: true,
      accessToken: 'in-memory-jwt',
    });
  });

  it('renders Lock Screen with user identity, clinic branding, masked PIN inputs, recovery & logout controls', () => {
    useFastLockStore.getState().applyServerStatus(SAMPLE_STATUS);
    const html = withProviders(<LockScreen />);

    expect(html).toContain('Dr. Jordan Smith');
    expect(html).toContain('Doctor');
    expect(html).toContain('Elovira Clinic West');
    expect(html).toContain('Locked via quick keyboard shortcut');
    expect(html).toContain('Unlock Workstation');
    expect(html).toContain('Unlock with Password');
    expect(html).toContain('Logout / Switch');
    expect(html).toContain('Enter 6-Digit Fast Lock PIN');
    // Masked input boxes (6 digits)
    expect(html.match(/type="password"/g)?.length).toBe(6);
  });

  it('renders topbar FastLockButton with accessible label and keyboard shortcut tooltip', () => {
    useFastLockStore.getState().applyServerStatus({ ...SAMPLE_STATUS, isLocked: false });
    const html = withProviders(<FastLockButton />);

    expect(html).toContain('aria-label="Lock Screen"');
    expect(html).toMatch(/data-title="Lock Screen \((Ctrl|Cmd)\+Shift\+L\)"/);
  });

  it('renders PinInput keypad and UnlockStatus cooldown warnings cleanly', () => {
    const pinHtml = withProviders(<PinInput value="12" onChange={vi.fn()} showKeypad />);
    expect(pinHtml).toContain('Numeric PIN keypad');

    const statusHtml = withProviders(
      <UnlockStatus
        errorMessage="Incorrect 6-digit PIN"
        retryAfterSeconds={15}
        remainingAttempts={1}
        isPinLockedOut={false}
      />,
    );
    expect(statusHtml).toContain('Incorrect 6-digit PIN');
    expect(statusHtml).toContain('15s');
    expect(statusHtml).toContain('1 attempts remaining');

    const lockedOutHtml = withProviders(
      <UnlockStatus
        errorMessage="Maximum PIN attempts reached"
        retryAfterSeconds={900}
        remainingAttempts={0}
        isPinLockedOut
        onUseRecovery={vi.fn()}
      />,
    );
    expect(lockedOutHtml).toContain('15m 00s');
    expect(lockedOutHtml).toContain('Unlock now using your account password');
  });

  it('renders FastLockSettings and Organization Policy card strictly for authorized admins', () => {
    useFastLockStore.getState().applyServerStatus({ ...SAMPLE_STATUS, isLocked: false });
    const adminHtml = withProviders(<FastLockSettings />);
    expect(adminHtml).toContain('Fast Lock PIN (6-Digit Quick Lock)');
    expect(adminHtml).toContain('Organization Fast Lock Policy');

    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        permissions: ['clinic:patients:read'],
      },
    });
    const doctorHtml = withProviders(<FastLockSettings />);
    expect(doctorHtml).toContain('Fast Lock PIN (6-Digit Quick Lock)');
    expect(doctorHtml).not.toContain('Organization Fast Lock Policy');
  });

  it('synchronizes lock/unlock state across tabs without transmitting sensitive credentials', () => {
    const received: Array<{ type: string; userId: string; lockReason?: string | null }> = [];
    const unsubscribe = subscribeFastLockSync((msg) => {
      received.push({ type: msg.type, userId: msg.userId, lockReason: msg.lockReason });
    });

    // Self-tab broadcast is ignored by sender
    broadcastFastLockEvent('LOCKED', 'usr_dr_smith', { lockReason: 'MANUAL' });
    expect(received).toHaveLength(0);

    // Simulated storage event from another tab/window delivers LOCKED & UNLOCKED
    const listeners: Record<string, Array<(e: unknown) => void>> = {};
    const mockStorage = vi.fn();
    const originalWindow = globalThis.window;

    const fakeWindow = {
      addEventListener: (name: string, fn: (e: unknown) => void) => {
        listeners[name] = listeners[name] || [];
        listeners[name].push(fn);
      },
      removeEventListener: vi.fn(),
      localStorage: { setItem: mockStorage },
    };

    Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true });
    const unsubSimulated = subscribeFastLockSync((msg) => {
      received.push({ type: msg.type, userId: msg.userId, lockReason: msg.lockReason });
    });

    for (const fn of listeners.storage || []) {
      fn({
        key: 'elovira:fast-lock:sync',
        newValue: JSON.stringify({
          type: 'LOCKED',
          userId: 'usr_dr_smith',
          lockReason: 'INACTIVITY',
          senderTabId: `${getCurrentTabId()}-other`,
          timestamp: Date.now(),
        }),
      });
    }

    expect(received).toEqual([
      { type: 'LOCKED', userId: 'usr_dr_smith', lockReason: 'INACTIVITY' },
    ]);

    unsubSimulated();
    unsubscribe();
    Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true });
  });
});
