/**
 * @fileoverview Centralized API Client
 * @module lib/api-client
 * @description
 * Type-safe HTTP client for communicating with the Elovira backend API.
 * Handles JWT token attachment, 401 redirects, envelope unwrapping,
 * and error normalization.
 */

/** Structured API error returned by the backend */
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

/** Standard backend response envelope */
export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  data: T;
  requestId?: string;
  timestamp?: string;
}

/** Base URL sourced from Vite env, falls back to localhost:3000 */
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/**
 * Retrieves the stored JWT access token from localStorage.
 * Kept as a function so it reads the latest value on every request.
 */
function getAccessToken(): string | null {
  try {
    const raw = localStorage.getItem('elovira-auth');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.accessToken ?? null;
  } catch {
    return null;
  }
}

/**
 * Core request dispatcher — all HTTP methods funnel through here.
 * Attaches Authorization header when a token exists, handles
 * 401 responses by clearing auth state and redirecting to login,
 * and automatically unwraps standard backend response envelopes.
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle 401 — token expired or invalid
  if (response.status === 401) {
    localStorage.removeItem('elovira-auth');
    // Only redirect if not already on the login page
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
    throw { statusCode: 401, message: 'Unauthorized — session expired' } satisfies ApiError;
  }

  // Handle non-2xx responses
  if (!response.ok) {
    let errorBody: ApiError;
    try {
      const errJson = await response.json();
      errorBody = {
        statusCode: errJson.statusCode || response.status,
        message: errJson.message || errJson.error || response.statusText || 'Request failed',
        error: errJson.error,
      };
    } catch {
      errorBody = {
        statusCode: response.status,
        message: response.statusText || 'Request failed',
      };
    }
    throw errorBody;
  }

  // 204 No Content — return undefined
  if (response.status === 204) {
    return undefined as T;
  }

  const json = await response.json();

  // Automatically unwrap standard backend response envelope { success, data, ... }
  if (json && typeof json === 'object' && 'data' in json && 'success' in json) {
    return json.data as T;
  }

  return json as T;
}

/**
 * Public API client with typed HTTP methods.
 * Every method returns a Promise resolving to the deserialized (and unwrapped) JSON body.
 *
 * @example
 * const user = await apiClient.get<User>('/iam/me');
 * await apiClient.post<void>('/iam/logout', {});
 */
export const apiClient = {
  get: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'GET' }),

  post: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),
};
