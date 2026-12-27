import type { Language } from '../i18n'
import type { CategoryDefinition, CategoryId } from '../lib/categories'
import { bboxAround, haversineKm, type Bbox, type LatLon } from '../lib/geo'
import type { GeocodeResult, Place } from '../types/place'
import {
  NOMINATIM_CACHE_TTL_MS,
  OVERPASS_CACHE_TTL_MS,
  cacheKey,
  readCache,
  writeCache,
} from './cache'
import { nominatimClient, type NominatimClient } from './nominatim'
import {
  buildOverpassQuery,
  fetchOverpassResponse,
  parseOverpassResponse,
} from './overpass'

export interface SearchPlacesParams {
  center: LatLon
  radiusKm: number
  categories: readonly CategoryDefinition[]
  signal?: AbortSignal
}

export interface SearchPlacesResult {
  places: Place[]
  fromCache: boolean
}

const BBOX_CACHE_PRECISION = 4

export function overpassCacheKey(
  bbox: Bbox,
  categoryIds: readonly CategoryId[],
): string {
  return cacheKey(
    'overpass',
    [...categoryIds].sort().join('-'),
    bbox.south.toFixed(BBOX_CACHE_PRECISION),
    bbox.west.toFixed(BBOX_CACHE_PRECISION),
    bbox.north.toFixed(BBOX_CACHE_PRECISION),
    bbox.east.toFixed(BBOX_CACHE_PRECISION),
  )
}

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function nominatimCacheKey(query: string, language: Language): string {
  return cacheKey(
    'nominatim',
    language,
    encodeURIComponent(normalizeQuery(query)),
  )
}

/**
 * Recherche les lieux des catégories demandées dans un rayon autour d'un point.
 * - Cache localStorage par emprise + catégories (TTL 24 h).
 * - Filtre les résultats sur le rayon réel (Haversine), pas seulement la bbox.
 */
export async function searchPlaces(
  params: SearchPlacesParams,
  options: { fetchImpl?: typeof fetch } = {},
): Promise<SearchPlacesResult> {
  if (params.categories.length === 0) {
    return { places: [], fromCache: false }
  }

  const bbox = bboxAround(params.center, params.radiusKm)
  const key = overpassCacheKey(
    bbox,
    params.categories.map((category) => category.id),
  )

  const cached = readCache<Place[]>(key)
  if (cached) return { places: cached, fromCache: true }

  const query = buildOverpassQuery(params.categories, bbox)
  const payload = await fetchOverpassResponse(query, {
    signal: params.signal,
    fetchImpl: options.fetchImpl,
  })
  const parsed = parseOverpassResponse(payload)

  const center: LatLon = {
    latitude: params.center.latitude,
    longitude: params.center.longitude,
  }
  const places = parsed.filter(
    (place) => haversineKm(center, place) <= params.radiusKm + 1e-9,
  )

  writeCache(key, places, OVERPASS_CACHE_TTL_MS)
  return { places, fromCache: false }
}

/**
 * Géocode une requête via Nominatim (cache 7 jours, throttle 1 req/s côté client).
 */
export async function geocodePlaces(
  query: string,
  language: Language,
  options: { signal?: AbortSignal; client?: NominatimClient } = {},
): Promise<GeocodeResult[]> {
  const normalized = normalizeQuery(query)
  if (!normalized) return []

  const key = nominatimCacheKey(normalized, language)
  const cached = readCache<GeocodeResult[]>(key)
  if (cached) return cached

  const client = options.client ?? nominatimClient
  const results = await client.search(normalized, language, options.signal)
  if (results.length > 0) {
    writeCache(key, results, NOMINATIM_CACHE_TTL_MS)
  }
  return results
}
