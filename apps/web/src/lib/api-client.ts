/**
 * @fileoverview Centralized API Client with Cookie-Backed Refresh Retry
 * @module lib/api-client
 * @description
 * Type-safe HTTP client for communicating with the Elovira backend API.
 * Reads short-lived JWT access tokens strictly from in-memory auth state,
 * sends HttpOnly refresh cookies via `credentials: 'include'`, coalesces
 * 401 token refreshes transparently, and unwraps API response envelopes.
 */

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
  code?: string;
  lockReason?: string;
  retryAfterSeconds?: number;
  remainingAttempts?: number;
  isPinLockedOut?: boolean;
  affectedUsersCount?: number;
  affectedUsersSample?: Array<{ id: string; fullName: string; email: string }>;
}

export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  data: T;
  requestId?: string;
  timestamp?: string;
}

export interface AuthTokenHandlers {
  getAccessToken: () => string | null;
  getSelectedBranchId?: () => string | null;
  onSessionRefreshed: (session: {
    token: string;
    user: unknown;
    availableTenants?: unknown[];
    isLocked?: boolean;
  }) => void;
  onSessionLocked?: (lockReason?: string) => void;
  onAccessBlocked?: (error: ApiError) => void;
  onPasswordResetRequired?: (error: ApiError) => void;
  onSessionExpired: () => void;
}

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/** Public API base URL (supports absolute URLs in dev or relative `/api` behind reverse proxy). */
export const API_BASE_URL = BASE_URL;

/** Builds an absolute `ws://` or `wss://` endpoint compatible with both direct ports and `/api` proxies. */
export function resolveWebSocketUrl(endpoint: string): string {
  const normalized = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (/^https?:\/\//i.test(BASE_URL)) {
    return `${BASE_URL.replace(/^http/i, 'ws')}${normalized}`;
  }
  const protocol = typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = typeof window !== 'undefined' ? window.location.host : 'localhost';
  const prefix = BASE_URL.startsWith('/') ? BASE_URL : `/${BASE_URL}`;
  return `${protocol}//${host}${prefix.replace(/\/$/, '')}${normalized}`;
}

let authHandlers: AuthTokenHandlers = {
  getAccessToken: () => null,
  onSessionRefreshed: () => {},
  onSessionExpired: () => {},
};

let refreshPromise: Promise<string | null> | null = null;

/** Registers in-memory token callbacks owned by the Zustand auth store. */
export function configureAuthHandlers(handlers: AuthTokenHandlers): void {
  authHandlers = handlers;
}

async function performTokenRefresh(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${BASE_URL}/iam/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) return null;
        const json = await res.json();
        const data = json && typeof json === 'object' && 'data' in json && 'success' in json ? json.data : json;
        if (data?.token) {
          authHandlers.onSessionRefreshed({
            token: data.token,
            user: data.user,
            availableTenants: data.availableTenants,
            isLocked: Boolean(data.isLocked),
          });
          return data.token as string;
        }
        return null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

/** Exposes cookie-backed silent refresh for session restoration on page reload. */
export async function refreshAccessToken(): Promise<string | null> {
  return performTokenRefresh();
}

function buildUrl(endpoint: string): string {
  return `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  try {
    const errJson = await response.json();
    return {
      statusCode: errJson.statusCode || response.status,
      message: errJson.message || errJson.error || response.statusText || 'Request failed',
      error: errJson.error,
      code: errJson.code,
      lockReason: errJson.lockReason,
      retryAfterSeconds: typeof errJson.retryAfterSeconds === 'number' ? errJson.retryAfterSeconds : undefined,
      remainingAttempts: typeof errJson.remainingAttempts === 'number' ? errJson.remainingAttempts : undefined,
      isPinLockedOut: typeof errJson.isPinLockedOut === 'boolean' ? errJson.isPinLockedOut : undefined,
      affectedUsersCount: typeof errJson.affectedUsersCount === 'number' ? errJson.affectedUsersCount : undefined,
      affectedUsersSample: Array.isArray(errJson.affectedUsersSample) ? errJson.affectedUsersSample : undefined,
    };
  } catch {
    return {
      statusCode: response.status,
      message: response.statusText || 'Request failed',
    };
  }
}

async function executeFetch(endpoint: string, options: RequestInit, token: string | null): Promise<Response> {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((options.headers as Record<string, string>) ?? {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const branchId = authHandlers.getSelectedBranchId?.();
  if (branchId) {
    headers['X-Branch-Id'] = branchId;
  }

  return fetch(buildUrl(endpoint), {
    ...options,
    credentials: 'include',
    headers,
  });
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  hasRetried = false,
): Promise<T> {
  const response = await executeFetch(endpoint, options, authHandlers.getAccessToken());
  const isAuthEndpoint =
    endpoint.startsWith('/iam/login')
    || endpoint.startsWith('/iam/register')
    || endpoint.startsWith('/iam/refresh');
  const isFastLockCredentialEndpoint =
    endpoint.startsWith('/iam/fast-lock/verify')
    || endpoint.startsWith('/iam/fast-lock/recovery')
    || endpoint.startsWith('/iam/fast-lock/setup')
    || endpoint.startsWith('/iam/fast-lock/change-pin')
    || endpoint.startsWith('/iam/fast-lock/disable')
    || endpoint.startsWith('/iam/change-password');

  if (response.status === 423) {
    const lockedError = await parseErrorResponse(response);
    if (lockedError.code === 'PASSWORD_RESET_REQUIRED') {
      authHandlers.onPasswordResetRequired?.(lockedError);
    } else {
      authHandlers.onSessionLocked?.(lockedError.lockReason);
    }
    throw lockedError;
  }

  if (response.status === 403 && !isAuthEndpoint) {
    const parsed403 = await parseErrorResponse(response);
    if (
      parsed403.code === 'IP_BLOCKED' ||
      parsed403.code === 'ALLOWLIST_REQUIRED' ||
      parsed403.code === 'ACCOUNT_SUSPENDED'
    ) {
      authHandlers.onAccessBlocked?.(parsed403);
    }
    throw parsed403;
  }

  if (response.status === 401) {
    const parsed401 = await parseErrorResponse(response);
    if (endpoint.startsWith('/iam/login') || endpoint.startsWith('/iam/register')) {
      throw parsed401;
    }
    const isInvalidCredentialCheck =
      isFastLockCredentialEndpoint &&
      (parsed401.code === 'INVALID_PIN' ||
        parsed401.message === 'Incorrect account password' ||
        parsed401.message === 'Current password does not match');

    if (isInvalidCredentialCheck) {
      throw parsed401;
    }

    if (!isAuthEndpoint && !hasRetried) {
      const freshToken = await performTokenRefresh();
      if (freshToken) {
        return request<T>(endpoint, options, true);
      }
    }

    authHandlers.onSessionExpired();
    if (
      !isAuthEndpoint &&
      typeof window !== 'undefined' &&
      !window.location.pathname.includes('/login')
    ) {
      window.location.href = '/login';
    }
    throw { statusCode: 401, message: 'Unauthorized — session expired' } satisfies ApiError;
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const json = await response.json();
  if (json && typeof json === 'object' && 'data' in json && 'success' in json) {
    return json.data as T;
  }
  return json as T;
}

export interface ApiRequestOptions {
  signal?: AbortSignal;
}

export const apiClient = {
  get: <T>(endpoint: string, options?: ApiRequestOptions) =>
    request<T>(endpoint, { method: 'GET', signal: options?.signal }),

  post: <T>(endpoint: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>(endpoint, {
      method: 'POST',
      signal: options?.signal,
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: 'PATCH',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),

  postRaw: async (endpoint: string, body?: unknown): Promise<Response> => {
    let response = await executeFetch(
      endpoint,
      {
        method: 'POST',
        body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
      },
      authHandlers.getAccessToken(),
    );
    if (response.status === 401) {
      const freshToken = await performTokenRefresh();
      if (freshToken) {
        response = await executeFetch(
          endpoint,
          {
            method: 'POST',
            body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
          },
          freshToken,
        );
      }
    }
    if (response.status === 423) {
      const lockedError = await parseErrorResponse(response);
      if (lockedError.code === 'PASSWORD_RESET_REQUIRED') {
        authHandlers.onPasswordResetRequired?.(lockedError);
      } else {
        authHandlers.onSessionLocked?.(lockedError.lockReason);
      }
      throw lockedError;
    }
    if (!response.ok) {
      throw await parseErrorResponse(response);
    }
    return response;
  },

  getRaw: async (endpoint: string): Promise<Response> => {
    let response = await executeFetch(endpoint, { method: 'GET' }, authHandlers.getAccessToken());
    if (response.status === 401) {
      const freshToken = await performTokenRefresh();
      if (freshToken) {
        response = await executeFetch(endpoint, { method: 'GET' }, freshToken);
      }
    }
    if (response.status === 423) {
      const lockedError = await parseErrorResponse(response);
      if (lockedError.code === 'PASSWORD_RESET_REQUIRED') {
        authHandlers.onPasswordResetRequired?.(lockedError);
      } else {
        authHandlers.onSessionLocked?.(lockedError.lockReason);
      }
      throw lockedError;
    }
    if (!response.ok) {
      throw await parseErrorResponse(response);
    }
    return response;
  },
};

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function extractFilenameFromDisposition(disposition: string | null, fallback: string): string {
  if (!disposition) return fallback;
  const utf8Match = disposition.match(/filename\*\s*=\s*UTF-8''([^;\n]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return utf8Match[1].trim();
    }
  }
  const match = disposition.match(/filename="?([^"]+)"?/i);
  return match?.[1] || fallback;
}

/** Downloads an authenticated binary endpoint via Fetch + Blob object URL without exposing tokens in query strings. */
export async function downloadProtectedFile(
  endpoint: string,
  fallbackFilename: string,
  options?: { method?: 'GET' | 'POST'; body?: unknown },
): Promise<void> {
  const response =
    options?.method === 'POST'
      ? await apiClient.postRaw(endpoint, options.body)
      : await apiClient.getRaw(endpoint);
  const blob = await response.blob();
  const filename = extractFilenameFromDisposition(
    response.headers.get('content-disposition'),
    fallbackFilename,
  );
  triggerBlobDownload(blob, filename);
}
