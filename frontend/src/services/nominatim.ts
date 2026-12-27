import type { Language } from '../i18n'
import type { GeocodeResult } from '../types/place'
import { OsmApiError, toApiError } from './errors'

export const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search'
export const NOMINATIM_MIN_INTERVAL_MS = 1100
export const NOMINATIM_TIMEOUT_MS = 15_000

export interface NominatimClientOptions {
  fetchImpl?: typeof fetch
  minIntervalMs?: number
  timeoutMs?: number
  now?: () => number
  sleep?: (ms: number) => Promise<void>
}

function parseNominatimResults(payload: unknown): GeocodeResult[] {
  if (!Array.isArray(payload)) {
    throw new OsmApiError('nominatim', 'parse', 'Réponse Nominatim invalide')
  }

  const results: GeocodeResult[] = []
  for (const raw of payload) {
    if (typeof raw !== 'object' || raw === null) continue
    const item = raw as Record<string, unknown>
    const latitude = typeof item.lat === 'string' ? Number(item.lat) : NaN
    const longitude = typeof item.lon === 'string' ? Number(item.lon) : NaN
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      typeof item.display_name !== 'string'
    ) {
      continue
    }

    const result: GeocodeResult = {
      id: String(item.place_id ?? `${latitude},${longitude}`),
      displayName: item.display_name,
      latitude,
      longitude,
    }
    if (typeof item.type === 'string') result.type = item.type
    results.push(result)
  }

  return results
}

/**
 * Crée un client Nominatim respectant la limite d'une requête par seconde.
 * Les appels concurrents sont mis en file d'attente et sérialisés.
 */
export function createNominatimClient(options: NominatimClientOptions = {}) {
  const fetchImpl = options.fetchImpl ?? fetch
  const minIntervalMs = options.minIntervalMs ?? NOMINATIM_MIN_INTERVAL_MS
  const timeoutMs = options.timeoutMs ?? NOMINATIM_TIMEOUT_MS
  const now = options.now ?? (() => Date.now())
  const sleep =
    options.sleep ??
    ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)))

  let lastRequestAt = Number.NEGATIVE_INFINITY
  let chain: Promise<unknown> = Promise.resolve()

  async function requestSearch(
    query: string,
    language: Language,
    signal?: AbortSignal,
  ): Promise<GeocodeResult[]> {
    const elapsed = now() - lastRequestAt
    if (elapsed < minIntervalMs) {
      await sleep(minIntervalMs - elapsed)
    }
    if (signal?.aborted) {
      throw new OsmApiError('nominatim', 'aborted', 'Requête annulée')
    }
    lastRequestAt = now()

    const url = new URL(NOMINATIM_ENDPOINT)
    url.searchParams.set('q', query)
    url.searchParams.set('format', 'jsonv2')
    url.searchParams.set('limit', '5')
    url.searchParams.set('addressdetails', '0')
    url.searchParams.set('accept-language', language)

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
      const response = await fetchImpl(url.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })

      if (response.status === 429) {
        throw new OsmApiError(
          'nominatim',
          'rate-limit',
          'Nominatim temporairement limité (429)',
          429,
        )
      }
      if (!response.ok) {
        throw new OsmApiError(
          'nominatim',
          'http',
          `Erreur Nominatim (${response.status})`,
          response.status,
        )
      }

      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        throw new OsmApiError('nominatim', 'parse', 'Réponse Nominatim illisible')
      }
      return parseNominatimResults(payload)
    } catch (error) {
      if (error instanceof OsmApiError) throw error
      if (signal?.aborted) {
        throw new OsmApiError('nominatim', 'aborted', 'Requête annulée')
      }
      if (timedOut) {
        throw new OsmApiError('nominatim', 'timeout', 'Délai Nominatim dépassé')
      }
      throw toApiError(error, 'nominatim')
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
    }
  }

  function search(
    query: string,
    language: Language,
    signal?: AbortSignal,
  ): Promise<GeocodeResult[]> {
    const task = chain.then(() => requestSearch(query, language, signal))
    chain = task.catch(() => undefined)
    return task
  }

  return { search }
}

export type NominatimClient = ReturnType<typeof createNominatimClient>

export const nominatimClient = createNominatimClient()
