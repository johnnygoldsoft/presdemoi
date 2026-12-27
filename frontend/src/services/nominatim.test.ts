import { describe, expect, it, vi } from 'vitest'
import { createNominatimClient, NOMINATIM_ENDPOINT } from './nominatim'

function response(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  } as unknown as Response
}

const SAMPLE_PAYLOAD = [
  {
    place_id: 123,
    display_name: 'Bè, Lomé, Togo',
    lat: '6.136',
    lon: '1.224',
    type: 'suburb',
  },
  {
    place_id: 456,
    display_name: 'Sans coordonnées',
    lat: 'abc',
    lon: '1.2',
  },
  { place_id: 789, display_name: 'Aflao, Togo', lat: '6.1', lon: '1.18' },
]

describe('createNominatimClient', () => {
  it('appelle Nominatim avec les bons paramètres et parse les résultats', async () => {
    const fetchImpl = vi.fn(
      async (_input: RequestInfo | URL, _init?: RequestInit) =>
        response(SAMPLE_PAYLOAD),
    )
    const client = createNominatimClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      sleep: async () => {},
    })

    const results = await client.search('Bè, Lomé', 'fr')

    expect(results).toEqual([
      {
        id: '123',
        displayName: 'Bè, Lomé, Togo',
        latitude: 6.136,
        longitude: 1.224,
        type: 'suburb',
      },
      {
        id: '789',
        displayName: 'Aflao, Togo',
        latitude: 6.1,
        longitude: 1.18,
      },
    ])

    const url = new URL(String(fetchImpl.mock.calls[0]?.[0]))
    expect(`${url.origin}${url.pathname}`).toBe(NOMINATIM_ENDPOINT)
    expect(url.searchParams.get('q')).toBe('Bè, Lomé')
    expect(url.searchParams.get('format')).toBe('jsonv2')
    expect(url.searchParams.get('limit')).toBe('5')
    expect(url.searchParams.get('accept-language')).toBe('fr')
  })

  it('respecte au moins 1,1 s entre deux requêtes', async () => {
    let current = 1000
    const sleeps: number[] = []
    const fetchImpl = vi.fn(async () => response([]))
    const client = createNominatimClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      now: () => current,
      sleep: async (ms) => {
        sleeps.push(ms)
        current += ms
      },
      minIntervalMs: 1100,
    })

    await client.search('Bè', 'fr')
    expect(sleeps).toEqual([])

    // 300 ms plus tard : il faut attendre 800 ms de plus.
    current += 300
    await client.search('Aflao', 'en')
    expect(sleeps).toEqual([800])

    // Juste après : attente complète de 1100 ms.
    await client.search('Kpalimé', 'fr')
    expect(sleeps).toEqual([800, 1100])
    expect(fetchImpl).toHaveBeenCalledTimes(3)
  })

  it('sérialise les requêtes concurrentes', async () => {
    let current = 0
    const sleeps: number[] = []
    const fetchImpl = vi.fn(async () => response([]))
    const client = createNominatimClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      now: () => current,
      sleep: async (ms) => {
        sleeps.push(ms)
        current += ms
      },
    })

    await Promise.all([
      client.search('premier', 'fr'),
      client.search('deuxieme', 'fr'),
      client.search('troisieme', 'fr'),
    ])

    expect(fetchImpl).toHaveBeenCalledTimes(3)
    expect(sleeps).toEqual([1100, 1100])
  })

  it('rejette une réponse non tableau', async () => {
    const fetchImpl = vi.fn(async () => response({ error: 'nope' }))
    const client = createNominatimClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      sleep: async () => {},
    })

    await expect(client.search('Bè', 'fr')).rejects.toMatchObject({
      service: 'nominatim',
      code: 'parse',
    })
  })

  it('mappe les erreurs HTTP', async () => {
    const fetch429 = vi.fn(async () => response([], 429))
    const client429 = createNominatimClient({
      fetchImpl: fetch429 as unknown as typeof fetch,
      sleep: async () => {},
    })
    await expect(client429.search('Bè', 'fr')).rejects.toMatchObject({
      code: 'rate-limit',
      status: 429,
    })

    const fetch500 = vi.fn(async () => response([], 500))
    const client500 = createNominatimClient({
      fetchImpl: fetch500 as unknown as typeof fetch,
      sleep: async () => {},
    })
    await expect(client500.search('Bè', 'fr')).rejects.toMatchObject({
      code: 'http',
      status: 500,
    })
  })

  it('mappe les erreurs réseau', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })
    const client = createNominatimClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      sleep: async () => {},
    })
    await expect(client.search('Bè', 'fr')).rejects.toMatchObject({
      service: 'nominatim',
      code: 'network',
    })
  })

  it('signale un timeout', async () => {
    const fetchImpl = vi.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'))
          })
        }),
    )
    const client = createNominatimClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      sleep: async () => {},
      timeoutMs: 15,
    })
    await expect(client.search('Bè', 'fr')).rejects.toMatchObject({
      code: 'timeout',
    })
  })

  it('signale une annulation externe', async () => {
    const controller = new AbortController()
    controller.abort()
    const fetchImpl = vi.fn()
    const client = createNominatimClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      sleep: async () => {},
    })
    await expect(
      client.search('Bè', 'fr', controller.signal),
    ).rejects.toMatchObject({ code: 'aborted' })
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})
