/**
 * @fileoverview Authentication State Store
 * @module store/auth
 * @description
 * Zustand store managing user authentication state including login, register,
 * logout, and session validation. Persists the access token in localStorage
 * so sessions survive page refreshes.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient, type ApiError } from '@/lib/api-client';

// ── Types ────────────────────────────────────────────────────────────────────

/** User profile returned by the API */
export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  tenantId: string;
  roles: string[];
  permissions: string[];
  isSuperAdmin: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Login request payload */
export interface LoginPayload {
  email: string;
  password: string;
}

/** Registration request payload */
export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  tenantId: string;
}

/** Shape of the auth store state */
interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  /** Authenticate with email/password, stores token and user */
  login: (payload: LoginPayload) => Promise<void>;

  /** Register a new account */
  register: (payload: RegisterPayload) => Promise<void>;

  /** Invalidate session and clear stored credentials */
  logout: () => Promise<void>;

  /** Validate current token by fetching the user profile */
  checkAuth: () => Promise<void>;

  /** Reset error state */
  clearError: () => void;
}

// ── API response shapes ──────────────────────────────────────────────────────

interface LoginResponse {
  token: string;
  user: AuthUser;
}

interface RegisterResponse {
  token: string;
  user: AuthUser;
}

// ── Store ────────────────────────────────────────────────────────────────────

/**
 * Auth store with localStorage persistence for the access token.
 * The 'elovira-auth' key stores { state: { accessToken } } — the api-client
 * reads from this same key to attach the Bearer header.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (payload: LoginPayload) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.post<LoginResponse>('/iam/login', payload);
          set({
            user: response.user,
            accessToken: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (err) {
          const apiErr = err as ApiError;
          const message = Array.isArray(apiErr.message)
            ? apiErr.message.join(', ')
            : apiErr.message || 'Login failed';
          set({ isLoading: false, error: message, isAuthenticated: false });
          throw err;
        }
      },

      register: async (payload: RegisterPayload) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.post<RegisterResponse>('/iam/register', payload);
          set({
            user: response.user,
            accessToken: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (err) {
          const apiErr = err as ApiError;
          const message = Array.isArray(apiErr.message)
            ? apiErr.message.join(', ')
            : apiErr.message || 'Registration failed';
          set({ isLoading: false, error: message });
          throw err;
        }
      },

      logout: async () => {
        try {
          // Attempt server-side session invalidation
          await apiClient.post('/iam/logout', {});
        } catch {
          // Proceed with local cleanup even if the API call fails
        }
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },

      checkAuth: async () => {
        const { accessToken } = get();
        if (!accessToken) {
          set({ isAuthenticated: false, user: null });
          return;
        }
        set({ isLoading: true });
        try {
          const user = await apiClient.get<AuthUser>('/iam/me');
          set({ user, isAuthenticated: true, isLoading: false });
        } catch {
          // Token is invalid or expired — clear everything
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'elovira-auth',
      // Only persist the token — user profile is re-fetched on checkAuth
      partialize: (state) => ({
        accessToken: state.accessToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
