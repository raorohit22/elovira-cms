/**
 * @fileoverview Authentication State Store (Memory-Only Access JWT + Cookie Refresh)
 * @module store/auth
 * @description
 * Zustand store managing authentication, available tenant memberships,
 * tenant switching, and cookie-backed session restoration without writing raw
 * bearer JWTs into localStorage.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  apiClient,
  configureAuthHandlers,
  refreshAccessToken,
  type ApiError,
} from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';
import { useFastLockStore } from '@/store/fast-lock';
import { broadcastFastLockEvent } from '@/features/fast-lock/utils/fast-lock-sync';
import type { RoleSummaryDto } from '@elovira/contracts';
import type { FastLockPublicStatus } from '@/features/fast-lock/types/fast-lock';

export interface TenantMembershipSummary {
  tenantId: string;
  tenantName: string;
  roles: string[];
  roleDetails?: RoleSummaryDto[];
  isDefault: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  tenantId: string;
  roles: string[];
  roleDetails?: RoleSummaryDto[];
  permissions: string[];
  isSuperAdmin: boolean;
  isActive: boolean;
  patientId?: string;
  patientMrn?: string;
  deniedPermissions?: string[];
  allowedBranches?: string[];
  allowedDepartments?: string[];
  landingRoute?: string;
  availableTenants?: TenantMembershipSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  tenantId: string;
}

interface AuthSessionResponse {
  token: string;
  accessToken?: string;
  tokenTtlMs?: number;
  isLocked?: boolean;
  user: AuthUser;
  availableTenants?: TenantMembershipSummary[];
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  availableTenants: TenantMembershipSummary[];
  selectedBranchId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  errorCode: string | null;

  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  switchTenant: (tenantId: string) => Promise<void>;
  setSelectedBranchId: (branchId: string | null) => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

function normalizeErrorMessage(err: unknown, fallback: string): string {
  const apiErr = err as ApiError;
  if (Array.isArray(apiErr?.message)) return apiErr.message.join(', ');
  return apiErr?.message || fallback;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      availableTenants: [],
      selectedBranchId: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      errorCode: null,

      login: async (payload: LoginPayload) => {
        set({ isLoading: true, error: null, errorCode: null });
        try {
          queryClient.clear();
          useFastLockStore.getState().resetFastLockState();
          const response = await apiClient.post<AuthSessionResponse>('/iam/login', payload);
          const token = response.accessToken || response.token;
          set({
            user: response.user,
            accessToken: token,
            availableTenants: response.availableTenants || response.user.availableTenants || [],
            isAuthenticated: true,
            isLoading: false,
            error: null,
            errorCode: null,
          });
          return response.user;
        } catch (err) {
          const apiErr = err as ApiError;
          set({
            isLoading: false,
            error: normalizeErrorMessage(err, 'Login failed'),
            errorCode: apiErr?.code || null,
            isAuthenticated: false,
          });
          throw err;
        }
      },

      register: async (payload: RegisterPayload) => {
        set({ isLoading: true, error: null });
        try {
          queryClient.clear();
          useFastLockStore.getState().resetFastLockState();
          const response = await apiClient.post<AuthSessionResponse>('/iam/register', payload);
          const token = response.accessToken || response.token;
          set({
            user: response.user,
            accessToken: token,
            availableTenants: response.availableTenants || response.user.availableTenants || [],
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return response.user;
        } catch (err) {
          set({ isLoading: false, error: normalizeErrorMessage(err, 'Registration failed') });
          throw err;
        }
      },

      switchTenant: async (tenantId: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.post<AuthSessionResponse>('/iam/switch-tenant', { tenantId });
          const token = response.accessToken || response.token;
          queryClient.clear();
          useFastLockStore.getState().resetFastLockState();
          set({
            user: response.user,
            accessToken: token,
            availableTenants: response.availableTenants || response.user.availableTenants || [],
            selectedBranchId: null,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err) {
          set({ isLoading: false, error: normalizeErrorMessage(err, 'Failed to switch tenant') });
          throw err;
        }
      },

      setSelectedBranchId: (branchId: string | null) => {
        set({ selectedBranchId: branchId });
        queryClient.invalidateQueries();
      },

      logout: async () => {
        const currentUserId = get().user?.id;
        try {
          await apiClient.post('/iam/logout', {});
        } catch {
          // Always clear local state even if backend revocation request fails
        }
        if (currentUserId) {
          broadcastFastLockEvent('LOGOUT', currentUserId);
        }
        useFastLockStore.getState().resetFastLockState();
        queryClient.clear();
        set({
          user: null,
          accessToken: null,
          availableTenants: [],
          selectedBranchId: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },

      checkAuth: async () => {
        const { accessToken, isAuthenticated } = get();
        if (!accessToken && !isAuthenticated) {
          set({ isAuthenticated: false, user: null, accessToken: null });
          return;
        }

        set({ isLoading: true });
        try {
          if (!accessToken) {
            const refreshed = await refreshAccessToken();
            if (!refreshed) {
              throw new Error('Refresh failed');
            }
          }
          const lockStatus = await apiClient.get<FastLockPublicStatus>('/iam/fast-lock/status');
          useFastLockStore.getState().applyServerStatus(lockStatus);

          if (lockStatus.isLocked) {
            const existingUser = get().user;
            const nowIso = new Date().toISOString();
            const safeLockedUser: AuthUser = existingUser || {
              id: lockStatus.displayUser.id,
              email: lockStatus.displayUser.email,
              fullName: lockStatus.displayUser.fullName,
              tenantId: lockStatus.displayUser.tenantId,
              roles: [lockStatus.displayUser.roleLabel],
              permissions: [],
              isSuperAdmin: false,
              isActive: true,
              createdAt: nowIso,
              updatedAt: nowIso,
            };
            set({
              user: safeLockedUser,
              isAuthenticated: true,
              isLoading: false,
            });
            return;
          }

          const user = await apiClient.get<AuthUser>('/iam/me');
          set({
            user,
            availableTenants: user.availableTenants || get().availableTenants,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch {
          useFastLockStore.getState().resetFastLockState();
          set({
            user: null,
            accessToken: null,
            availableTenants: [],
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      clearError: () => set({ error: null, errorCode: null }),
    }),
    {
      name: 'elovira-auth',
      // Only persist the session-hint boolean; never persist raw bearer JWTs in localStorage.
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        selectedBranchId: state.selectedBranchId,
      }),
    },
  ),
);

configureAuthHandlers({
  getAccessToken: () => useAuthStore.getState().accessToken,
  getSelectedBranchId: () => useAuthStore.getState().selectedBranchId,
  onSessionRefreshed: ({ token, user, availableTenants, isLocked }) => {
    if (isLocked !== undefined) {
      useFastLockStore.getState().setLockedImmediate(isLocked);
    }
    useAuthStore.setState({
      accessToken: token,
      user: (user as AuthUser) || useAuthStore.getState().user,
      availableTenants:
        (availableTenants as TenantMembershipSummary[] | undefined) ||
        useAuthStore.getState().availableTenants,
      isAuthenticated: true,
    });
  },
  onSessionLocked: (lockReason) => {
    const uid = useAuthStore.getState().user?.id;
    useFastLockStore.getState().setLockedImmediate(true, lockReason || 'MANUAL');
    if (uid) {
      broadcastFastLockEvent('LOCKED', uid, { lockReason });
    }
  },
  onAccessBlocked: (err) => {
    const msg = Array.isArray(err.message) ? err.message.join(', ') : err.message;
    useFastLockStore.getState().resetFastLockState();
    queryClient.clear();
    useAuthStore.setState({
      user: null,
      accessToken: null,
      availableTenants: [],
      isAuthenticated: false,
      isLoading: false,
      error: msg || 'Access blocked by security policy',
      errorCode: err.code || 'IP_BLOCKED',
    });
    if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
      window.location.href = '/login-cover';
    }
  },
  onPasswordResetRequired: () => {
    if (typeof window !== 'undefined' && !window.location.pathname.includes('/security-settings')) {
      window.location.href = '/security-settings';
    }
  },
  onSessionExpired: () => {
    useFastLockStore.getState().resetFastLockState();
    queryClient.clear();
    useAuthStore.setState({
      user: null,
      accessToken: null,
      availableTenants: [],
      isAuthenticated: false,
      isLoading: false,
    });
  },
});
