/**
 * @fileoverview Stale Deployment Chunk Recovery Helpers
 * @module router/chunk-recovery
 * @description
 * Recovers transparently when a client browser with an older Vite manifest navigates to a
 * freshly rebuilt container whose lazy route chunk hash has rotated.
 */

import { lazy, type ComponentType } from 'react';

const CHUNK_RELOAD_STORAGE_KEY = 'elovira:chunk-reload-ts';
const RELOAD_COOLDOWN_MS = 15_000;

export function isStaleChunkError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
        ? error
        : '';
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading chunk [\d\w-]+ failed|ChunkLoadError/i.test(
    msg,
  );
}

/**
 * Triggers a single cooldown-protected page reload to fetch the latest `index.html` manifest.
 * Returns `true` if a reload was initiated.
 */
export function triggerOneShotChunkReload(): boolean {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') {
    return false;
  }
  try {
    const now = Date.now();
    const last = Number(sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY) || '0');
    if (now - last < RELOAD_COOLDOWN_MS) {
      return false;
    }
    sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function lazyWithChunkRecovery<T extends ComponentType>(
  importer: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch (error) {
      if (isStaleChunkError(error) && triggerOneShotChunkReload()) {
        // Keep Suspense pending cleanly while browser navigates on reload
        return new Promise<{ default: T }>(() => undefined);
      }
      throw error;
    }
  });
}
