import { useState } from 'react';
import { userKey } from '../utils/userKeys.js';

/**
 * useLS(base, defaultValue)
 * ─────────────────────────
 * Like useState but persisted in localStorage under a PER-USER key.
 * The key is  `base:email`  so every account has its own storage slot.
 *
 * For truly global keys (theme, auth flags) use plain localStorage directly.
 */
export function useLS(base, defaultValue) {
  // Build the actual storage key at hook initialisation time.
  // (The email is set before any protected page mounts, so this is safe.)
  const key = userKey(base);

  const [val, setVal] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const set = updater => {
    setVal(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch (err) {
        console.warn('[useLS] write error for key', key, err);
      }
      return next;
    });
  };

  return [val, set];
}
