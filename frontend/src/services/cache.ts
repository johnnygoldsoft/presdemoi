const CACHE_PREFIX = 'presdemoi.cache.'

export const OVERPASS_CACHE_TTL_MS = 24 * 60 * 60 * 1000
export const NOMINATIM_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000

interface CacheEntry<T> {
  expiresAt: number
  value: T
}

function getStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function cacheKey(...parts: Array<string | number>): string {
  return `${CACHE_PREFIX}${parts.join(':')}`
}

export function readCache<T>(key: string, now: number = Date.now()): T | null {
  const store = getStorage()
  if (!store) return null

  try {
    const raw = store.getItem(key)
    if (!raw) return null

    const entry = JSON.parse(raw) as CacheEntry<T>
    if (
      !entry ||
      typeof entry.expiresAt !== 'number' ||
      entry.expiresAt <= now
    ) {
      store.removeItem(key)
      return null
    }
    return entry.value
  } catch {
    try {
      store.removeItem(key)
    } catch {
      // Stockage inaccessible : rien à faire.
    }
    return null
  }
}

export function pruneExpiredCache(now: number = Date.now()): void {
  const store = getStorage()
  if (!store) return

  try {
    const keys: string[] = []
    for (let index = 0; index < store.length; index += 1) {
      const key = store.key(index)
      if (key?.startsWith(CACHE_PREFIX)) keys.push(key)
    }
    for (const key of keys) {
      const raw = store.getItem(key)
      if (!raw) continue
      try {
        const entry = JSON.parse(raw) as CacheEntry<unknown>
        if (
          !entry ||
          typeof entry.expiresAt !== 'number' ||
          entry.expiresAt <= now
        ) {
          store.removeItem(key)
        }
      } catch {
        store.removeItem(key)
      }
    }
  } catch {
    // Stockage inaccessible : rien à faire.
  }
}

export function writeCache<T>(
  key: string,
  value: T,
  ttlMs: number,
  now: number = Date.now(),
): void {
  const store = getStorage()
  if (!store) return

  const serialized = JSON.stringify({
    expiresAt: now + ttlMs,
    value,
  } satisfies CacheEntry<T>)

  try {
    store.setItem(key, serialized)
  } catch {
    pruneExpiredCache(now)
    try {
      store.setItem(key, serialized)
    } catch {
      // Quota dépassé ou stockage indisponible : on continue sans cache.
    }
  }
}

export function clearCache(): void {
  const store = getStorage()
  if (!store) return

  try {
    const keys: string[] = []
    for (let index = 0; index < store.length; index += 1) {
      const key = store.key(index)
      if (key?.startsWith(CACHE_PREFIX)) keys.push(key)
    }
    for (const key of keys) store.removeItem(key)
  } catch {
    // Stockage inaccessible : rien à faire.
  }
}
