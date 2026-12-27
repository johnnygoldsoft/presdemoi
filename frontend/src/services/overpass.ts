import { CATEGORIES, type CategoryDefinition, type CategoryId } from '../lib/categories'
import type { Bbox } from '../lib/geo'
import type { OsmElementType, Place } from '../types/place'
import { OsmApiError, toApiError } from './errors'

export const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
] as const

export const OVERPASS_TIMEOUT_MS = 25_000

export interface OverpassElement {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat?: number; lon?: number }
  tags?: Record<string, string>
}

export interface OverpassResponse {
  elements: OverpassElement[]
}

function escapeTagValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

/**
 * Construit une requête Overpass QL pour les catégories et l'emprise demandées.
 * `nwr` couvre les nodes, ways et relations.
 */
export function buildOverpassQuery(
  categories: readonly CategoryDefinition[],
  bbox: Bbox,
): string {
  const bboxText = [
    bbox.south.toFixed(6),
    bbox.west.toFixed(6),
    bbox.north.toFixed(6),
    bbox.east.toFixed(6),
  ].join(',')

  const statements = categories.flatMap((category) =>
    category.osmFilters.map((filter) => {
      const separator = filter.indexOf('=')
      const key = filter.slice(0, separator)
      const value = filter.slice(separator + 1)
      return `  nwr["${escapeTagValue(key)}"="${escapeTagValue(value)}"](${bboxText});`
    }),
  )

  return `[out:json][timeout:25];\n(\n${statements.join('\n')}\n);\nout center tags;`
}

/** Détermine la catégorie d'un élément OSM à partir de ses tags. */
export function matchCategory(tags: Record<string, string>): CategoryId | undefined {
  for (const category of CATEGORIES) {
    for (const filter of category.osmFilters) {
      const separator = filter.indexOf('=')
      const key = filter.slice(0, separator)
      const value = filter.slice(separator + 1)
      if (tags[key] === value) return category.id
    }
  }
  return undefined
}

function buildAddress(tags: Record<string, string>): string | undefined {
  const full = tags['addr:full']?.trim()
  if (full) return full

  const line = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'] ?? tags['addr:town'] ?? tags['addr:village'],
  ]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(' ')

  return line || undefined
}

function nonEmpty(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

/**
 * Transforme une réponse Overpass en liste de lieux normalisés.
 * Les éléments sans coordonnées ou hors catégories sont ignorés.
 */
export function parseOverpassResponse(payload: unknown): Place[] {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !Array.isArray((payload as { elements?: unknown }).elements)
  ) {
    throw new OsmApiError('overpass', 'parse', 'Réponse Overpass invalide')
  }

  const elements = (payload as { elements: unknown[] }).elements
  const places: Place[] = []
  const seen = new Set<string>()

  for (const raw of elements) {
    if (typeof raw !== 'object' || raw === null) continue
    const element = raw as Partial<OverpassElement>

    if (
      element.type !== 'node' &&
      element.type !== 'way' &&
      element.type !== 'relation'
    ) {
      continue
    }
    if (typeof element.id !== 'number') continue

    const latitude = element.lat ?? element.center?.lat
    const longitude = element.lon ?? element.center?.lon
    if (
      typeof latitude !== 'number' ||
      typeof longitude !== 'number' ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      continue
    }

    const tags: Record<string, string> = {}
    if (element.tags && typeof element.tags === 'object') {
      for (const [key, value] of Object.entries(element.tags)) {
        if (typeof value === 'string') tags[key] = value
      }
    }

    const category = matchCategory(tags)
    if (!category) continue

    const id = `${element.type}/${element.id}`
    if (seen.has(id)) continue
    seen.add(id)

    const place: Place = {
      id,
      osmType: element.type as OsmElementType,
      osmId: element.id,
      name: (tags.name ?? tags.brand ?? tags.operator ?? '').trim(),
      category,
      latitude,
      longitude,
    }

    const address = buildAddress(tags)
    if (address) place.address = address
    const phone = nonEmpty(tags.phone ?? tags['contact:phone'])
    if (phone) place.phone = phone
    const hours = nonEmpty(tags.opening_hours)
    if (hours) place.hours = hours
    const website = nonEmpty(tags.website ?? tags['contact:website'])
    if (website) place.website = website

    places.push(place)
  }

  return places
}

async function requestEndpoint(
  endpoint: string,
  query: string,
  timeoutMs: number,
  fetchImpl: typeof fetch,
  signal?: AbortSignal,
): Promise<OverpassResponse> {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  const onAbort = () => controller.abort()
  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', onAbort)
  }

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    })

    if (response.status === 429 || response.status === 504) {
      throw new OsmApiError(
        'overpass',
        'rate-limit',
        `Overpass temporairement indisponible (${response.status})`,
        response.status,
      )
    }
    if (!response.ok) {
      throw new OsmApiError(
        'overpass',
        'http',
        `Erreur Overpass (${response.status})`,
        response.status,
      )
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      throw new OsmApiError('overpass', 'parse', 'Réponse Overpass illisible')
    }

    if (
      typeof payload !== 'object' ||
      payload === null ||
      !Array.isArray((payload as { elements?: unknown }).elements)
    ) {
      throw new OsmApiError('overpass', 'parse', 'Réponse Overpass invalide')
    }

    return payload as OverpassResponse
  } catch (error) {
    if (error instanceof OsmApiError) throw error
    if (signal?.aborted) {
      throw new OsmApiError('overpass', 'aborted', 'Requête annulée')
    }
    if (timedOut) {
      throw new OsmApiError('overpass', 'timeout', 'Délai Overpass dépassé')
    }
    throw toApiError(error, 'overpass')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

export interface FetchOverpassOptions {
  signal?: AbortSignal
  endpoints?: readonly string[]
  timeoutMs?: number
  fetchImpl?: typeof fetch
}

/**
 * Interroge Overpass avec bascule automatique vers un endpoint de secours.
 */
export async function fetchOverpassResponse(
  query: string,
  options: FetchOverpassOptions = {},
): Promise<OverpassResponse> {
  const endpoints = options.endpoints ?? OVERPASS_ENDPOINTS
  const timeoutMs = options.timeoutMs ?? OVERPASS_TIMEOUT_MS
  const fetchImpl = options.fetchImpl ?? fetch

  if (options.signal?.aborted) {
    throw new OsmApiError('overpass', 'aborted', 'Requête annulée')
  }

  let lastError: OsmApiError | null = null

  for (const endpoint of endpoints) {
    try {
      return await requestEndpoint(
        endpoint,
        query,
        timeoutMs,
        fetchImpl,
        options.signal,
      )
    } catch (error) {
      const apiError = toApiError(error, 'overpass')
      if (apiError.code === 'aborted') throw apiError
      lastError = apiError
    }
  }

  throw (
    lastError ??
    new OsmApiError('overpass', 'network', 'Aucun endpoint Overpass disponible')
  )
}
