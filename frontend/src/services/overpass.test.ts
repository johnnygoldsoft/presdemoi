import { describe, expect, it, vi } from 'vitest'
import { getCategory } from '../lib/categories'
import { OsmApiError } from './errors'
import {
  buildOverpassQuery,
  fetchOverpassResponse,
  matchCategory,
  parseOverpassResponse,
} from './overpass'

const BBOX = { south: 6.1, west: 1.18, north: 6.2, east: 1.28 }

function response(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  } as unknown as Response
}

describe('buildOverpassQuery', () => {
  it('génère une requête QL par catégories et bbox', () => {
    const query = buildOverpassQuery(
      [getCategory('health'), getCategory('fuel')],
      BBOX,
    )

    expect(query).toContain('[out:json][timeout:25];')
    expect(query).toContain(
      'nwr["amenity"="pharmacy"](6.100000,1.180000,6.200000,1.280000);',
    )
    expect(query).toContain(
      'nwr["amenity"="hospital"](6.100000,1.180000,6.200000,1.280000);',
    )
    expect(query).toContain(
      'nwr["amenity"="fuel"](6.100000,1.180000,6.200000,1.280000);',
    )
    expect(query).toContain('out center tags;')
    expect(query).not.toContain('internet_access')
    expect(query).not.toContain('amenity"="bank')
  })

  it('n’inclut pas la catégorie Tech / Wi-Fi', () => {
    const categories = ['health', 'banks', 'fuel', 'food'].map((id) =>
      getCategory(id as 'health'),
    )
    const query = buildOverpassQuery(categories, BBOX)
    expect(query).not.toContain('wlan')
    expect(query).not.toContain('internet_cafe')
  })
})

describe('matchCategory', () => {
  it('associe les tags OSM aux catégories du MVP', () => {
    expect(matchCategory({ amenity: 'pharmacy' })).toBe('health')
    expect(matchCategory({ amenity: 'clinic' })).toBe('health')
    expect(matchCategory({ amenity: 'bank' })).toBe('banks')
    expect(matchCategory({ amenity: 'atm' })).toBe('banks')
    expect(matchCategory({ shop: 'mobile_money' })).toBe('banks')
    expect(matchCategory({ amenity: 'fuel' })).toBe('fuel')
    expect(matchCategory({ shop: 'supermarket' })).toBe('food')
    expect(matchCategory({ amenity: 'internet_cafe' })).toBeUndefined()
    expect(matchCategory({ amenity: 'restaurant' })).toBeUndefined()
  })
})

describe('parseOverpassResponse', () => {
  it('normalise nodes, ways et relations', () => {
    const places = parseOverpassResponse({
      elements: [
        {
          type: 'node',
          id: 1,
          lat: 6.14,
          lon: 1.21,
          tags: {
            amenity: 'pharmacy',
            name: 'Pharmacie du Port',
            'addr:housenumber': '12',
            'addr:street': 'Boulevard du 13 Janvier',
            'addr:city': 'Lomé',
            phone: '+228 22 00 00 00',
            opening_hours: 'Mo-Sa 08:00-20:00',
            website: 'https://example.org',
          },
        },
        {
          type: 'way',
          id: 2,
          center: { lat: 6.15, lon: 1.22 },
          tags: { amenity: 'bank', name: 'Banque Exemple' },
        },
        {
          type: 'relation',
          id: 3,
          center: { lat: 6.16, lon: 1.23 },
          tags: { shop: 'supermarket', brand: 'Super Marché' },
        },
        {
          type: 'node',
          id: 4,
          lat: 6.17,
          lon: 1.24,
          tags: { amenity: 'fuel', operator: 'Station Opérateur' },
        },
      ],
    })

    expect(places).toHaveLength(4)
    expect(places[0]).toEqual({
      id: 'node/1',
      osmType: 'node',
      osmId: 1,
      name: 'Pharmacie du Port',
      category: 'health',
      latitude: 6.14,
      longitude: 1.21,
      address: '12 Boulevard du 13 Janvier Lomé',
      phone: '+228 22 00 00 00',
      hours: 'Mo-Sa 08:00-20:00',
      website: 'https://example.org',
    })
    expect(places[1]).toMatchObject({
      id: 'way/2',
      osmType: 'way',
      name: 'Banque Exemple',
      category: 'banks',
      latitude: 6.15,
      longitude: 1.22,
    })
    expect(places[2]).toMatchObject({
      id: 'relation/3',
      name: 'Super Marché',
      category: 'food',
    })
    expect(places[3]).toMatchObject({
      id: 'node/4',
      name: 'Station Opérateur',
      category: 'fuel',
    })
  })

  it('ignore les éléments sans coordonnées, hors catégorie ou dupliqués', () => {
    const places = parseOverpassResponse({
      elements: [
        { type: 'node', id: 1, tags: { amenity: 'pharmacy' } },
        {
          type: 'node',
          id: 2,
          lat: 6.14,
          lon: 1.21,
          tags: { amenity: 'restaurant', name: 'Resto' },
        },
        {
          type: 'node',
          id: 3,
          lat: 6.14,
          lon: 1.21,
          tags: { amenity: 'pharmacy', name: 'Sans adresse' },
        },
        {
          type: 'node',
          id: 3,
          lat: 6.14,
          lon: 1.21,
          tags: { amenity: 'pharmacy', name: 'Doublon' },
        },
        { type: 'area', id: 4, lat: 6.14, lon: 1.21, tags: { amenity: 'fuel' } },
        'invalide',
      ],
    })

    expect(places).toHaveLength(1)
    expect(places[0]).toMatchObject({
      id: 'node/3',
      name: 'Sans adresse',
      category: 'health',
    })
    expect(places[0]?.address).toBeUndefined()
    expect(places[0]?.phone).toBeUndefined()
  })

  it('utilise addr:full et contact:phone en repli', () => {
    const places = parseOverpassResponse({
      elements: [
        {
          type: 'node',
          id: 10,
          lat: 6.14,
          lon: 1.21,
          tags: {
            amenity: 'clinic',
            'addr:full': 'Quartier Bè, Lomé',
            'contact:phone': '+228 90 00 00 00',
            'contact:website': 'clinique.example',
          },
        },
      ],
    })
    expect(places[0]).toMatchObject({
      name: '',
      address: 'Quartier Bè, Lomé',
      phone: '+228 90 00 00 00',
      website: 'clinique.example',
    })
  })

  it('rejette une réponse invalide', () => {
    expect(() => parseOverpassResponse(null)).toThrow(OsmApiError)
    expect(() => parseOverpassResponse({})).toThrow(/invalide/i)
    try {
      parseOverpassResponse({ foo: 'bar' })
    } catch (error) {
      expect(error).toMatchObject({ service: 'overpass', code: 'parse' })
    }
  })
})

describe('fetchOverpassResponse', () => {
  it('bascule vers l’endpoint de secours en cas d’échec', async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      if (String(input).includes('overpass-api.de')) {
        return response({}, 504)
      }
      return response({
        elements: [
          {
            type: 'node',
            id: 1,
            lat: 6.14,
            lon: 1.21,
            tags: { amenity: 'pharmacy', name: 'Pharmacie' },
          },
        ],
      })
    })

    const payload = await fetchOverpassResponse('query', {
      endpoints: ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'],
      fetchImpl: fetchImpl as unknown as typeof fetch,
    })

    expect(fetchImpl).toHaveBeenCalledTimes(2)
    expect(String(fetchImpl.mock.calls[1]?.[0])).toContain('kumi.systems')
    expect(payload.elements).toHaveLength(1)

    const init = fetchImpl.mock.calls[0]?.[1]
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe('data=query')
  })

  it('échoue avec la dernière erreur quand tous les endpoints échouent', async () => {
    const fetchImpl = vi.fn(async () => response({}, 500))
    await expect(
      fetchOverpassResponse('query', {
        endpoints: ['https://a.test/api', 'https://b.test/api'],
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toMatchObject({ service: 'overpass', code: 'http', status: 500 })
    expect(fetchImpl).toHaveBeenCalledTimes(2)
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

    await expect(
      fetchOverpassResponse('query', {
        endpoints: ['https://a.test/api'],
        timeoutMs: 15,
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toMatchObject({ service: 'overpass', code: 'timeout' })
  })

  it('signale une annulation externe', async () => {
    const controller = new AbortController()
    controller.abort()
    const fetchImpl = vi.fn()
    await expect(
      fetchOverpassResponse('query', {
        signal: controller.signal,
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toMatchObject({ code: 'aborted' })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('signale une réponse illisible', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('bad json')
      },
    }) as unknown as Response)

    await expect(
      fetchOverpassResponse('query', {
        endpoints: ['https://a.test/api'],
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toMatchObject({ code: 'parse' })
  })
})
