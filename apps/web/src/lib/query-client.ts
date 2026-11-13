/**
 * @fileoverview TanStack React Query Client Configuration
 * @module lib/query-client
 * @description
 * Configures and exports the global QueryClient instance used by the entire
 * Elovira frontend. Provides sensible defaults for stale time, retry, and
 * refetch-on-window-focus behavior.
 */

import { QueryClient } from '@tanstack/react-query';

/**
 * Singleton QueryClient shared across the app via QueryClientProvider.
 *
 * Defaults:
 * - staleTime: 30s (data considered fresh for 30 seconds)
 * - retry: 1 attempt on failure
 * - refetchOnWindowFocus: false (prevent aggressive refetching)
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
