import { beforeEach, describe, expect, it } from 'vitest'
import { cacheKey, clearCache, pruneExpiredCache, readCache, writeCache } from './cache'

describe('cache localStorage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('relit une valeur avant expiration', () => {
    const key = cacheKey('test', 'a')
    writeCache(key, { hello: 'world' }, 1000, 100)
    expect(readCache(key, 500)).toEqual({ hello: 'world' })
    expect(readCache(key, 1099)).toEqual({ hello: 'world' })
  })

  it('supprime et ignore une valeur expirée', () => {
    const key = cacheKey('test', 'expired')
    writeCache(key, [1, 2, 3], 1000, 100)
    expect(readCache(key, 1100)).toBeNull()
    expect(window.localStorage.getItem(key)).toBeNull()
  })

  it('supprime une entrée corrompue', () => {
    const key = cacheKey('test', 'corrupt')
    window.localStorage.setItem(key, '{pas du json')
    expect(readCache(key)).toBeNull()
    expect(window.localStorage.getItem(key)).toBeNull()
  })

  it('ne touche pas aux clés hors espace de noms', () => {
    window.localStorage.setItem('autre.cle', 'valeur')
    const key = cacheKey('test', 'ok')
    writeCache(key, 'x', 1000, 0)
    clearCache()
    expect(window.localStorage.getItem(key)).toBeNull()
    expect(window.localStorage.getItem('autre.cle')).toBe('valeur')
  })

  it('purge uniquement les entrées expirées', () => {
    writeCache(cacheKey('a'), 'ancien', 100, 0)
    writeCache(cacheKey('b'), 'recent', 1000, 0)
    window.localStorage.setItem('presdemoi.cache.corrupt', 'oops')
    pruneExpiredCache(500)
    expect(window.localStorage.getItem(cacheKey('a'))).toBeNull()
    expect(window.localStorage.getItem('presdemoi.cache.corrupt')).toBeNull()
    expect(readCache(cacheKey('b'), 500)).toBe('recent')
  })
})
