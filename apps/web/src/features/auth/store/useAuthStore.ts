/**
 * @fileoverview Global Authentication & Multi-Tenant Session Store
 * @description Manages authenticated user profile, active tenant partition, and JWT tokens.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CanonicalUser, UserTenantMembership, AuthSession } from '@elovira/shared-types';

interface AuthState {
  user: CanonicalUser | null;
  activeTenant: UserTenantMembership | null;
  availableTenants: UserTenantMembership[];
  accessToken: string | null;
  refreshToken: string | null;
  activeBranchId: string | null;
  isAuthenticated: boolean;

  setSession: (session: AuthSession, refreshToken?: string) => void;
  setAccessToken: (token: string) => void;
  switchTenant: (activeTenant: UserTenantMembership, accessToken: string) => void;
  setActiveBranch: (branchId: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      activeTenant: null,
      availableTenants: [],
      accessToken: null,
      refreshToken: null,
      activeBranchId: 'branch_main',
      isAuthenticated: false,

      setSession: (session, refreshToken) =>
        set({
          user: session.user,
          activeTenant: session.activeTenant,
          availableTenants: session.availableTenants,
          accessToken: session.accessToken,
          refreshToken: refreshToken || null,
          isAuthenticated: true,
        }),

      setAccessToken: (token) =>
        set({
          accessToken: token,
          isAuthenticated: true,
        }),

      switchTenant: (activeTenant, accessToken) =>
        set({
          activeTenant,
          accessToken,
        }),

      setActiveBranch: (branchId) =>
        set({
          activeBranchId: branchId,
        }),

      logout: () =>
        set({
          user: null,
          activeTenant: null,
          availableTenants: [],
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'elovira_auth_session',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
