import React, { lazy, ComponentType } from 'react';

const RELOAD_FLAG_KEY = 'seekr_chunk_reload_attempted';

function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    msg.includes('error loading dynamically imported module')
  );
}

export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const maxAttempts = 2;
    let lastError: unknown;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const mod = await factory();
        try {
          sessionStorage.removeItem(RELOAD_FLAG_KEY);
        } catch {}
        return mod;
      } catch (err) {
        lastError = err;
        if (!isChunkLoadError(err) || attempt === maxAttempts - 1) {
          break;
        }
        await new Promise((resolve) => window.setTimeout(resolve, 350));
      }
    }

    if (isChunkLoadError(lastError) && typeof window !== 'undefined') {
      try {
        const alreadyReloaded = sessionStorage.getItem(RELOAD_FLAG_KEY) === '1';
        if (!alreadyReloaded) {
          sessionStorage.setItem(RELOAD_FLAG_KEY, '1');
          window.location.reload();
          // Keep Suspense pending while page reloads
          return new Promise<{ default: T }>(() => {});
        }
      } catch {}
    }

    throw lastError;
  });
}
