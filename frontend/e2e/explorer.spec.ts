import { expect, test, type Page } from '@playwright/test'

// Pixel PNG transparent 1×1 : évite tout appel réseau vers les tuiles OSM.
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
)

interface OsmElement {
  type: 'node' | 'way'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags: Record<string, string>
}

const LOME_ELEMENTS: OsmElement[] = [
  {
    type: 'node',
    id: 101,
    lat: 6.1385,
    lon: 1.2125,
    tags: {
      amenity: 'pharmacy',
      name: 'Pharmacie du Marché',
      'addr:street': 'Rue du Marché',
      'addr:city': 'Lomé',
      phone: '+228 22 00 11 22',
      opening_hours: 'Mo-Sa 08:00-20:00',
    },
  },
  {
    type: 'node',
    id: 102,
    lat: 6.142,
    lon: 1.218,
    tags: {
      amenity: 'fuel',
      name: 'Station Centrale',
      'addr:street': 'Boulevard Circulaire',
      'addr:city': 'Lomé',
    },
  },
  {
    type: 'way',
    id: 201,
    center: { lat: 6.1505, lon: 1.2105 },
    tags: {
      amenity: 'bank',
      name: 'Banque du Golfe',
    },
  },
]

const BE_ELEMENTS: OsmElement[] = [
  {
    type: 'node',
    id: 401,
    lat: 6.1362,
    lon: 1.2242,
    tags: {
      amenity: 'pharmacy',
      name: 'Pharmacie de Bè',
      'addr:street': 'Rue de Bè',
      'addr:city': 'Lomé',
    },
  },
]

const SOTOUBOUA_ELEMENTS: OsmElement[] = [
  {
    type: 'node',
    id: 301,
    lat: 8.567,
    lon: 0.984,
    tags: {
      amenity: 'pharmacy',
      name: 'Pharmacie de Sotouboua',
    },
  },
]

const USER_ELEMENTS: OsmElement[] = [
  {
    type: 'node',
    id: 501,
    lat: 6.201,
    lon: 1.301,
    tags: {
      amenity: 'pharmacy',
      name: 'Pharmacie des Cocotiers',
      'addr:street': 'Rue des Cocotiers',
      'addr:city': 'Lomé',
    },
  },
]

const CENTERS: Array<{ lat: number; lon: number; elements: OsmElement[] }> = [
  { lat: 6.1375, lon: 1.2125, elements: LOME_ELEMENTS },
  { lat: 6.136, lon: 1.224, elements: BE_ELEMENTS },
  { lat: 8.5667, lon: 0.9833, elements: SOTOUBOUA_ELEMENTS },
  { lat: 6.2, lon: 1.3, elements: USER_ELEMENTS },
]

const NOMINATIM_RESULTS = [
  {
    place_id: 501,
    display_name: 'Bè, Lomé, Togo',
    lat: '6.1360',
    lon: '1.2240',
    type: 'suburb',
  },
]

interface OsmMockState {
  overpassQueries: string[]
  nominatimQueries: string[]
  tileRequests: number
}

/**
 * Intercepte toutes les APIs externes :
 * - tuiles OSM → PNG transparent ;
 * - Overpass → POI filtrés selon les tags réellement demandés dans la requête QL ;
 * - Nominatim → un résultat pour « Bè », aucun sinon.
 * Le centre de la bbox permet de simuler la zone (Lomé, Bè, Sotouboua, position utilisateur).
 */
async function mockOsm(page: Page): Promise<OsmMockState> {
  const state: OsmMockState = {
    overpassQueries: [],
    nominatimQueries: [],
    tileRequests: 0,
  }

  await page.route('https://tile.openstreetmap.org/**', async (route) => {
    state.tileRequests += 1
    await route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: TINY_PNG,
      headers: { 'access-control-allow-origin': '*' },
    })
  })

  await page.route(
    /^https:\/\/overpass(-api\.de|\.kumi\.systems)\/api\/interpreter/,
    async (route) => {
      const params = new URLSearchParams(route.request().postData() ?? '')
      const query = params.get('data') ?? ''
      state.overpassQueries.push(query)

      const match = query.match(
        /\((-?\d+\.\d+),(-?\d+\.\d+),(-?\d+\.\d+),(-?\d+\.\d+)\)/,
      )
      if (!match) {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'bbox manquante' }),
          headers: { 'access-control-allow-origin': '*' },
        })
        return
      }

      const [south, west, north, east] = match.slice(1, 5).map(Number)
      const center = {
        lat: ((south ?? 0) + (north ?? 0)) / 2,
        lon: ((west ?? 0) + (east ?? 0)) / 2,
      }
      const nearest = CENTERS.reduce((best, candidate) => {
        const bestDistance = Math.hypot(
          best.lat - center.lat,
          best.lon - center.lon,
        )
        const candidateDistance = Math.hypot(
          candidate.lat - center.lat,
          candidate.lon - center.lon,
        )
        return candidateDistance < bestDistance ? candidate : best
      })

      const elements = nearest.elements.filter((element) =>
        Object.entries(element.tags).some(([key, value]) =>
          query.includes(`"${key}"="${value}"`),
        ),
      )

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ elements }),
        headers: { 'access-control-allow-origin': '*' },
      })
    },
  )

  await page.route(
    /^https:\/\/nominatim\.openstreetmap\.org\/search/,
    async (route) => {
      const url = new URL(route.request().url())
      const query = url.searchParams.get('q') ?? ''
      state.nominatimQueries.push(query)
      const results = /b[eè]/i.test(query) ? NOMINATIM_RESULTS : []
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(results),
        headers: { 'access-control-allow-origin': '*' },
      })
    },
  )

  return state
}

test.describe('Explorateur cartographique (desktop)', () => {
  test('parcours complet : résultats, fiche, copie GPS et itinéraires', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const state = await mockOsm(page)
    await page.goto('/')

    const list = page.getByRole('list', { name: 'Liste des lieux' })
    await expect(
      list.getByRole('button', { name: /Pharmacie du Marché/ }),
    ).toBeVisible()
    await expect(page.getByText('3 lieux', { exact: true })).toBeVisible()
    await expect(page.getByText('Tech / Wi-Fi')).toHaveCount(0)

    // Carte Leaflet, marqueurs et attribution OSM visibles.
    await expect(page.locator('.leaflet-container')).toBeVisible()
    await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible()
    await expect(
      page.getByRole('link', { name: '© OpenStreetMap contributors' }),
    ).toBeVisible()
    expect(state.tileRequests).toBeGreaterThan(0)

    // Recherche initiale uniquement : un appel Overpass, aucun Nominatim.
    expect(state.overpassQueries).toHaveLength(1)
    expect(state.overpassQueries[0]).toContain('amenity"="pharmacy')
    expect(state.overpassQueries[0]).not.toContain('internet_access')
    expect(state.nominatimQueries).toHaveLength(0)

    // Tri par distance : la pharmacie la plus proche du centre est en premier.
    const cards = list.getByRole('button')
    await expect(cards.first()).toContainText('Pharmacie du Marché')
    await expect(cards.nth(1)).toContainText('Station Centrale')

    await list.getByRole('button', { name: /Pharmacie du Marché/ }).click()

    await expect(
      page.getByRole('heading', { level: 2, name: 'Pharmacie du Marché' }),
    ).toBeVisible()
    await expect(page.getByText('Rue du Marché Lomé')).toBeVisible()
    await expect(page.getByText('+228 22 00 11 22')).toBeVisible()
    await expect(page.getByText('Mo-Sa 08:00-20:00')).toBeVisible()
    await expect(page.getByText('6.13850, 1.21250')).toBeVisible()

    const googleLink = page.getByRole('link', { name: 'Google Maps', exact: true })
    await expect(googleLink).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=6\.1385%2C1\.2125$/,
    )
    const osmLink = page.getByRole('link', { name: 'OpenStreetMap', exact: true })
    await expect(osmLink).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/directions?to=6.1385%2C1.2125',
    )
    await expect(
      page.getByRole('link', { name: 'Voir sur OpenStreetMap' }),
    ).toHaveAttribute('href', 'https://www.openstreetmap.org/node/101')

    await page.getByRole('button', { name: 'Copier les coordonnées' }).click()
    await expect(
      page.getByText('Coordonnées copiées dans le presse-papiers.'),
    ).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      '6.1385, 1.2125',
    )

    await page.getByRole('button', { name: 'Retour aux résultats' }).click()
    await expect(
      list.getByRole('button', { name: /Pharmacie du Marché/ }),
    ).toBeVisible()
    expect(state.overpassQueries).toHaveLength(1)
  })

  test('filtres, rayon, recherche de quartier et changement de ville', async ({
    page,
  }) => {
    const state = await mockOsm(page)
    await page.goto('/')

    const list = page.getByRole('list', { name: 'Liste des lieux' })
    await expect(
      list.getByRole('button', { name: /Pharmacie du Marché/ }),
    ).toBeVisible()

    // Décocher « Santé » relance Overpass sans les tags de santé.
    await page.getByRole('button', { name: 'Santé', exact: true }).click()
    await expect(page.getByText('2 lieux', { exact: true })).toBeVisible()
    await expect(
      list.getByRole('button', { name: /Pharmacie du Marché/ }),
    ).toHaveCount(0)
    await expect(
      list.getByRole('button', { name: /Station Centrale/ }),
    ).toBeVisible()
    expect(state.overpassQueries).toHaveLength(2)
    expect(state.overpassQueries[1]).not.toContain('pharmacy')
    expect(state.overpassQueries[1]).toContain('amenity"="bank')

    // Réactiver « Santé » avec les mêmes filtres que la recherche initiale :
    // les 3 lieux reviennent depuis le cache, sans nouvel appel Overpass.
    await page.getByRole('button', { name: 'Santé', exact: true }).click()
    await expect(page.getByText('3 lieux', { exact: true })).toBeVisible()
    await expect(
      list.getByRole('button', { name: /Pharmacie du Marché/ }),
    ).toBeVisible()
    await expect(page.getByText('Résultats en cache')).toBeVisible()
    expect(state.overpassQueries).toHaveLength(2)

    // Élargir le rayon à 5 km relance la requête avec une bbox plus large.
    const bboxPattern = /\((-?\d+\.\d+),(-?\d+\.\d+),(-?\d+\.\d+),(-?\d+\.\d+)\)/
    const southBefore = Number(
      state.overpassQueries[1]?.match(bboxPattern)?.[1] ?? 0,
    )
    await page.getByRole('button', { name: '5 km', exact: true }).click()
    await expect
      .poll(() => state.overpassQueries.length)
      .toBe(3)
    const southAfter = Number(
      state.overpassQueries[2]?.match(bboxPattern)?.[1] ?? 0,
    )
    expect(southAfter).toBeLessThan(southBefore)
    await expect(
      page.getByRole('button', { name: '5 km', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')

    // Recherche de quartier : Nominatim n'est appelé qu'à la soumission.
    const search = page.getByRole('searchbox', {
      name: 'Rechercher un quartier ou une rue',
    })
    await search.fill('Bè')
    expect(state.nominatimQueries).toHaveLength(0)

    await page.getByRole('button', { name: 'Rechercher', exact: true }).click()
    const option = page.getByRole('button', { name: 'Bè, Lomé, Togo' })
    await expect(option).toBeVisible()
    expect(state.nominatimQueries).toEqual(['bè'])

    await option.click()
    await expect(
      list.getByRole('button', { name: /Pharmacie de Bè/ }),
    ).toBeVisible()
    await expect(page.getByText('1 lieu', { exact: true })).toBeVisible()
    await expect(
      page.getByText('Triés par distance depuis le centre de recherche.'),
    ).toBeVisible()
    expect(state.overpassQueries).toHaveLength(4)
    await expect(search).toHaveValue('Bè')

    // Changement de ville : recentrage et nouvelle recherche à Sotouboua.
    await page.getByLabel('Ville').selectOption('sotouboua')
    await expect(
      list.getByRole('button', { name: /Pharmacie de Sotouboua/ }),
    ).toBeVisible()
    await expect(
      list.getByRole('button', { name: /Pharmacie de Bè/ }),
    ).toHaveCount(0)
    expect(state.overpassQueries).toHaveLength(5)
  })

  test('géolocalisation : recentrage, tri depuis la position et itinéraire', async ({
    page,
    context,
  }) => {
    await context.grantPermissions([
      'geolocation',
      'clipboard-read',
      'clipboard-write',
    ])
    await context.setGeolocation({ latitude: 6.2, longitude: 1.3 })
    const state = await mockOsm(page)
    await page.goto('/')

    const list = page.getByRole('list', { name: 'Liste des lieux' })
    await expect(
      list.getByRole('button', { name: /Pharmacie du Marché/ }),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Autour de moi' }).click()

    await expect(
      list.getByRole('button', { name: /Pharmacie des Cocotiers/ }),
    ).toBeVisible()
    await expect(
      page.getByText('Triés par distance depuis votre position.'),
    ).toBeVisible()
    await expect(page.locator('.user-location-dot')).toBeVisible()
    expect(state.overpassQueries).toHaveLength(2)

    await list.getByRole('button', { name: /Pharmacie des Cocotiers/ }).click()
    await expect(
      page.getByRole('heading', { level: 2, name: 'Pharmacie des Cocotiers' }),
    ).toBeVisible()
    await expect(page.getByText('160 m')).toBeVisible()

    const googleHref = await page
      .getByRole('link', { name: 'Google Maps', exact: true })
      .getAttribute('href')
    expect(googleHref).toContain('origin=6.2%2C1.3')
    expect(googleHref).toContain('destination=6.201%2C1.301')

    await expect(
      page.getByRole('link', { name: 'OpenStreetMap', exact: true }),
    ).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=6.2%2C1.3%3B6.201%2C1.301',
    )

    await page.getByRole('button', { name: 'Copier les coordonnées' }).click()
    await expect(
      page.getByText('Coordonnées copiées dans le presse-papiers.'),
    ).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      '6.201, 1.301',
    )
  })
})

test.describe('Explorateur cartographique (mobile)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('bottom sheet, fiche lieu et bascule FR → EN', async ({ page }) => {
    await mockOsm(page)
    await page.goto('/')

    // Panneau replié par défaut, la carte reste visible.
    const toggle = page.locator('button[aria-controls="explorer-panel-content"]')
    await expect(toggle).toBeVisible()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toHaveAccessibleName(
      'Afficher les filtres et résultats',
    )
    await expect(page.locator('.leaflet-container')).toBeVisible()

    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(toggle).toHaveAccessibleName(
      'Masquer les filtres et résultats',
    )

    const list = page.getByRole('list', { name: 'Liste des lieux' })
    await expect(
      list.getByRole('button', { name: /Pharmacie du Marché/ }),
    ).toBeVisible()

    await list.getByRole('button', { name: /Pharmacie du Marché/ }).click()
    await expect(
      page.getByRole('heading', { level: 2, name: 'Pharmacie du Marché' }),
    ).toBeVisible()

    // Bascule en anglais : libellés et attribut lang mis à jour.
    await page.getByRole('button', { name: 'English' }).click()
    await expect(page.getByText('Place details', { exact: true })).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 2, name: 'Pharmacie du Marché' }),
    ).toBeVisible()
    await expect(page.getByRole('link', { name: 'Google Maps' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    expect(
      await page.evaluate(() => window.localStorage.getItem('presdemoi.lang')),
    ).toBe('en')

    // Le panneau reste ouvert et son libellé est traduit.
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(toggle).toHaveAccessibleName('Hide filters and results')

    // Refermer le panneau masque la fiche.
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toHaveAccessibleName('Show filters and results')
    await expect(
      page.getByRole('heading', { level: 2, name: 'Pharmacie du Marché' }),
    ).toBeHidden()
  })
})
