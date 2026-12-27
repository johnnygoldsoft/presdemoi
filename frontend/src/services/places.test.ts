import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Language } from '../i18n'
import { getCategory } from '../lib/categories'
import type { GeocodeResult, Place } from '../types/place'
import type { NominatimClient } from './nominatim'
import {
  geocodePlaces,
  nominatimCacheKey,
  normalizeQuery,
  overpassCacheKey,
  searchPlaces,
} from './places'

const LOME = { latitude: 6.1375, longitude: 1.2125 }

function response(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  } as unknown as Response
}

const OVERPASS_PAYLOAD = {
  elements: [
    {
      type: 'node',
      id: 1,
      lat: 6.1405,
      lon: 1.2125,
      tags: { amenity: 'pharmacy', name: 'Pharmacie proche' },
    },
    {
      type: 'node',
      id: 2,
      lat: 6.165,
      lon: 1.2125,
      tags: { amenity: 'pharmacy', name: 'Pharmacie lointaine' },
    },
    {
      type: 'way',
      id: 3,
      center: { lat: 6.1375, lon: 1.215 },
      tags: { amenity: 'clinic', name: 'Clinique' },
    },
  ],
}

describe('normalizeQuery / clés de cache', () => {
  it('normalise la requête', () => {
    expect(normalizeQuery('  Bè   LOMÉ ')).toBe('bè lomé')
  })

  it('génère des clés stables et distinctes', () => {
    const a = nominatimCacheKey('Bè', 'fr')
    const b = nominatimCacheKey('  bè ', 'fr')
    const c = nominatimCacheKey('bè', 'en')
    expect(a).toBe(b)
    expect(a).not.toBe(c)

    const bbox = { south: 6.1, west: 1.18, north: 6.2, east: 1.28 }
    expect(overpassCacheKey(bbox, ['health', 'fuel'])).toBe(
      overpassCacheKey(bbox, ['fuel', 'health']),
    )
    expect(overpassCacheKey(bbox, ['health'])).not.toBe(
      overpassCacheKey(bbox, ['fuel']),
    )
  })
})

describe('searchPlaces', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('interroge Overpass, filtre selon le rayon réel et met en cache', async () => {
    const fetchImpl = vi.fn(
      async (_input: RequestInfo | URL, _init?: RequestInit) =>
        response(OVERPASS_PAYLOAD),
    )

    const first = await searchPlaces(
      {
        center: LOME,
        radiusKm: 1,
        categories: [getCategory('health')],
      },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    )

    expect(first.fromCache).toBe(false)
    expect(first.places.map((place) => place.name)).toEqual([
      'Pharmacie proche',
      'Clinique',
    ])
    expect(fetchImpl).toHaveBeenCalledTimes(1)

    const query = decodeURIComponent(
      String(fetchImpl.mock.calls[0]?.[1]?.body),
    )
    expect(query).toContain('data=')
    expect(query).toContain('amenity"="pharmacy')
    expect(query).not.toContain('fuel')
    expect(query).not.toContain('wlan')

    const second = await searchPlaces(
      {
        center: LOME,
        radiusKm: 1,
        categories: [getCategory('health')],
      },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    )

    expect(second.fromCache).toBe(true)
    expect(second.places).toEqual(first.places)
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('ne fait aucun appel réseau sans catégorie', async () => {
    const fetchImpl = vi.fn()
    const result = await searchPlaces(
      { center: LOME, radiusKm: 3, categories: [] },
      { fetchImpl: fetchImpl as unknown as typeof fetch },
    )
    expect(result).toEqual({ places: [], fromCache: false })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('propage les erreurs Overpass sans empoisonner le cache', async () => {
    const fetchImpl = vi.fn(async () => response({}, 500))
    await expect(
      searchPlaces(
        { center: LOME, radiusKm: 3, categories: [getCategory('fuel')] },
        { fetchImpl: fetchImpl as unknown as typeof fetch },
      ),
    ).rejects.toMatchObject({ service: 'overpass', code: 'http' })

    // Chaque tentative interroge les deux endpoints Overpass (principal puis secours).
    await expect(
      searchPlaces(
        { center: LOME, radiusKm: 3, categories: [getCategory('fuel')] },
        { fetchImpl: fetchImpl as unknown as typeof fetch },
      ),
    ).rejects.toMatchObject({ service: 'overpass' })
    expect(fetchImpl).toHaveBeenCalledTimes(4)
  })
})

describe('geocodePlaces', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('met en cache les résultats par requête normalisée et langue', async () => {
    const result: GeocodeResult[] = [
      {
        id: '1',
        displayName: 'Bè, Lomé, Togo',
        latitude: 6.13,
        longitude: 1.22,
      },
    ]
    const search = vi.fn(
      async (_query: string, _language: Language) => result,
    )
    const client = { search } as unknown as NominatimClient

    const first = await geocodePlaces('  Bè  ', 'fr', { client })
    expect(first).toEqual(result)
    expect(search).toHaveBeenCalledTimes(1)
    expect(search).toHaveBeenCalledWith('bè', 'fr', undefined)

    const second = await geocodePlaces('BÈ', 'fr', { client })
    expect(second).toEqual(result)
    expect(search).toHaveBeenCalledTimes(1)

    await geocodePlaces('Bè', 'en', { client })
    expect(search).toHaveBeenCalledTimes(2)
  })

  it('retourne un tableau vide pour une requête vide', async () => {
    const search = vi.fn()
    const client = { search } as unknown as NominatimClient
    expect(await geocodePlaces('   ', 'fr', { client })).toEqual([])
    expect(search).not.toHaveBeenCalled()
  })

  it('ne met pas en cache les recherches sans résultat', async () => {
    const search = vi.fn(
      async (_query: string, _language: Language): Promise<GeocodeResult[]> => [],
    )
    const client = { search } as unknown as NominatimClient

    await geocodePlaces('introuvable', 'fr', { client })
    await geocodePlaces('introuvable', 'fr', { client })
    expect(search).toHaveBeenCalledTimes(2)
  })
})

// Vérifie que le type Place reste compatible avec les fixtures du test.
const _typeCheck: Place | null = null
void _typeCheck
