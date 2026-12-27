import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n'
import { OsmApiError } from '../../services/errors'
import type { Place } from '../../types/place'
import type { MapViewProps } from '../map/MapView'
import { MapExplorerPage } from './MapExplorerPage'

const mocks = vi.hoisted(() => ({
  searchPlaces: vi.fn(),
  geocodePlaces: vi.fn(),
  getCurrentPosition: vi.fn(),
  copyText: vi.fn(),
  mapProps: null as MapViewProps | null,
}))

vi.mock('../map/MapView', () => ({
  MapView: (props: MapViewProps) => {
    mocks.mapProps = props
    return <div data-testid="map-view" />
  },
}))

vi.mock('../../services/places', () => ({
  searchPlaces: mocks.searchPlaces,
  geocodePlaces: mocks.geocodePlaces,
}))

vi.mock('../../lib/geolocation', () => ({
  getCurrentPosition: mocks.getCurrentPosition,
}))

vi.mock('../../lib/clipboard', () => ({
  copyText: mocks.copyText,
}))

const NEAR_PLACE: Place = {
  id: 'node/1',
  osmType: 'node',
  osmId: 1,
  name: 'Pharmacie proche',
  category: 'health',
  latitude: 6.139,
  longitude: 1.2125,
  address: 'Rue de la Pharmacie, Lomé',
}

const FAR_PLACE: Place = {
  id: 'node/2',
  osmType: 'node',
  osmId: 2,
  name: 'Station lointaine',
  category: 'fuel',
  latitude: 6.16,
  longitude: 1.2125,
}

function requestedCategoryIds(callIndex: number): string[] {
  const request = mocks.searchPlaces.mock.calls[callIndex]?.[0] as
    | { categories: Array<{ id: string }> }
    | undefined
  return request?.categories.map((category) => category.id) ?? []
}

function renderExplorer() {
  return render(
    <I18nProvider>
      <MapExplorerPage />
    </I18nProvider>,
  )
}

async function findNearPlace() {
  return screen.findByRole('button', { name: /Pharmacie proche/ })
}

describe('MapExplorerPage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mocks.searchPlaces.mockReset()
    mocks.geocodePlaces.mockReset()
    mocks.getCurrentPosition.mockReset()
    mocks.copyText.mockReset()
    mocks.mapProps = null

    mocks.searchPlaces.mockResolvedValue({
      places: [FAR_PLACE, NEAR_PLACE],
      fromCache: false,
    })
    mocks.copyText.mockResolvedValue(true)
  })

  it('charge les lieux autour de Lomé, les trie par distance et ouvre une fiche', async () => {
    const user = userEvent.setup()
    renderExplorer()

    await findNearPlace()

    expect(mocks.searchPlaces).toHaveBeenCalledTimes(1)
    const request = mocks.searchPlaces.mock.calls[0]?.[0] as {
      center: { latitude: number; longitude: number }
      radiusKm: number
      categories: Array<{ id: string }>
      signal: AbortSignal
    }
    expect(request.center).toEqual({ latitude: 6.1375, longitude: 1.2125 })
    expect(request.radiusKm).toBe(3)
    expect(request.categories.map((category) => category.id)).toEqual([
      'health',
      'banks',
      'fuel',
      'food',
    ])
    expect(request.signal).toBeInstanceOf(AbortSignal)

    expect(screen.getByText('2 lieux')).toBeInTheDocument()
    const items = within(
      screen.getByRole('list', { name: 'Liste des lieux' }),
    ).getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Pharmacie proche')
    expect(items[1]).toHaveTextContent('Station lointaine')

    expect(mocks.mapProps?.target).toMatchObject({
      latitude: 6.1375,
      longitude: 1.2125,
      zoom: 12,
    })
    expect(mocks.mapProps?.places.map((place) => place.id)).toEqual([
      'node/1',
      'node/2',
    ])

    await user.click(await findNearPlace())

    expect(
      screen.getByRole('heading', { level: 2, name: 'Pharmacie proche' }),
    ).toBeInTheDocument()
    expect(screen.getByText('170 m')).toBeInTheDocument()
    expect(screen.getByText('Rue de la Pharmacie, Lomé')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Liste des lieux' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copier les coordonnées' }))
    expect(mocks.copyText).toHaveBeenCalledWith('6.139, 1.2125')
    expect(
      await screen.findByText('Coordonnées copiées dans le presse-papiers.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retour aux résultats' }))
    expect(
      screen.getByRole('list', { name: 'Liste des lieux' }),
    ).toBeInTheDocument()
  })

  it('ouvre une fiche depuis un marqueur de la carte', async () => {
    renderExplorer()
    await findNearPlace()

    act(() => {
      mocks.mapProps?.onSelectPlace('node/2')
    })

    expect(
      screen.getByRole('heading', { level: 2, name: 'Station lointaine' }),
    ).toBeInTheDocument()
  })

  it('relance la recherche lors d’un changement de catégorie ou de rayon', async () => {
    const user = userEvent.setup()
    renderExplorer()
    await findNearPlace()

    await user.click(screen.getByRole('button', { name: 'Santé' }))
    await waitFor(() => expect(mocks.searchPlaces).toHaveBeenCalledTimes(2))
    expect(requestedCategoryIds(1)).toEqual(['banks', 'fuel', 'food'])
    expect(mocks.searchPlaces.mock.calls[1]?.[0]).toMatchObject({
      radiusKm: 3,
      center: { latitude: 6.1375, longitude: 1.2125 },
    })

    await user.click(screen.getByRole('button', { name: '5 km' }))
    await waitFor(() => expect(mocks.searchPlaces).toHaveBeenCalledTimes(3))
    expect(mocks.searchPlaces.mock.calls[2]?.[0]).toMatchObject({
      radiusKm: 5,
    })
    expect(requestedCategoryIds(2)).toEqual(['banks', 'fuel', 'food'])

    // Décocher les dernières catégories : la recherche est relancée tant
    // qu'il reste des catégories, puis aucun appel réseau quand la liste est vide.
    for (const name of ['Banques & transfert', 'Carburant', 'Alimentation']) {
      await user.click(screen.getByRole('button', { name }))
    }
    expect(
      await screen.findByText(
        'Sélectionnez au moins une catégorie pour lancer la recherche.',
      ),
    ).toBeInTheDocument()
    expect(mocks.searchPlaces).toHaveBeenCalledTimes(5)
    expect(requestedCategoryIds(4)).toEqual(['food'])
  })

  it('change de ville, recentre la carte et relance la recherche', async () => {
    const user = userEvent.setup()
    renderExplorer()
    await findNearPlace()

    await user.selectOptions(screen.getByLabelText('Ville'), 'sotouboua')

    await waitFor(() => expect(mocks.searchPlaces).toHaveBeenCalledTimes(2))
    expect(mocks.searchPlaces.mock.calls[1]?.[0]).toMatchObject({
      center: { latitude: 8.5667, longitude: 0.9833 },
      radiusKm: 3,
    })
    expect(mocks.mapProps?.target).toMatchObject({
      latitude: 8.5667,
      longitude: 0.9833,
      zoom: 14,
    })
  })

  it('recherche un lieu uniquement à la soumission puis recentre la carte', async () => {
    const user = userEvent.setup()
    mocks.geocodePlaces.mockResolvedValue([
      {
        id: 'place-42',
        displayName: 'Bè, Lomé, Togo',
        latitude: 6.136,
        longitude: 1.224,
      },
    ])
    renderExplorer()
    await findNearPlace()

    const input = screen.getByRole('searchbox', {
      name: 'Rechercher un quartier ou une rue',
    })
    await user.type(input, 'Bè')
    expect(mocks.geocodePlaces).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Rechercher' }))
    await waitFor(() =>
      expect(mocks.geocodePlaces).toHaveBeenCalledWith('Bè', 'fr', {
        signal: expect.any(AbortSignal),
      }),
    )

    const result = await screen.findByRole('button', { name: 'Bè, Lomé, Togo' })
    await user.click(result)

    await waitFor(() => expect(mocks.searchPlaces).toHaveBeenCalledTimes(2))
    expect(mocks.searchPlaces.mock.calls[1]?.[0]).toMatchObject({
      center: { latitude: 6.136, longitude: 1.224 },
      radiusKm: 3,
    })
    expect(mocks.mapProps?.target).toMatchObject({
      latitude: 6.136,
      longitude: 1.224,
      zoom: 14,
    })
    expect(
      screen.queryByRole('button', { name: 'Bè, Lomé, Togo' }),
    ).not.toBeInTheDocument()
  })

  it('affiche une erreur de recherche de lieu et permet de réessayer', async () => {
    const user = userEvent.setup()
    mocks.geocodePlaces
      .mockRejectedValueOnce(new OsmApiError('nominatim', 'timeout', 'Délai dépassé'))
      .mockResolvedValueOnce([
        {
          id: 'place-42',
          displayName: 'Bè, Lomé, Togo',
          latitude: 6.136,
          longitude: 1.224,
        },
      ])
    renderExplorer()
    await findNearPlace()

    await user.type(
      screen.getByRole('searchbox', {
        name: 'Rechercher un quartier ou une rue',
      }),
      'Bè',
    )
    await user.click(screen.getByRole('button', { name: 'Rechercher' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'Le service de recherche de lieu met trop de temps à répondre. Réessayez dans un instant.',
    )

    await user.click(within(alert).getByRole('button', { name: 'Réessayer' }))
    expect(
      await screen.findByRole('button', { name: 'Bè, Lomé, Togo' }),
    ).toBeInTheDocument()
    expect(mocks.geocodePlaces).toHaveBeenCalledTimes(2)
  })

  it('gère l’erreur Overpass, la nouvelle tentative et le déplacement de la carte', async () => {
    const user = userEvent.setup()
    mocks.searchPlaces
      .mockRejectedValueOnce(new OsmApiError('overpass', 'timeout', 'Délai dépassé'))
      .mockResolvedValue({ places: [NEAR_PLACE], fromCache: false })
    renderExplorer()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'Overpass met trop de temps à répondre. Réessayez dans un instant.',
    )

    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    await screen.findByRole('button', { name: /Pharmacie proche/ })
    expect(mocks.searchPlaces).toHaveBeenCalledTimes(2)

    act(() => {
      mocks.mapProps?.onMoveEnd({ latitude: 6.1575, longitude: 1.2125 })
    })

    expect(
      await screen.findByText(
        'La carte a bougé : relancez la recherche pour explorer cette zone.',
      ),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Rechercher dans cette zone' }),
    )
    await waitFor(() => expect(mocks.searchPlaces).toHaveBeenCalledTimes(3))
    expect(mocks.searchPlaces.mock.calls[2]?.[0]).toMatchObject({
      center: { latitude: 6.1575, longitude: 1.2125 },
    })
    await waitFor(() =>
      expect(
        screen.queryByText(
          'La carte a bougé : relancez la recherche pour explorer cette zone.',
        ),
      ).not.toBeInTheDocument(),
    )
  })

  it('se localise, recentre la carte et trie depuis la position utilisateur', async () => {
    const user = userEvent.setup()
    mocks.getCurrentPosition.mockResolvedValue({
      ok: true,
      position: { latitude: 6.2, longitude: 1.3 },
    })
    mocks.searchPlaces
      .mockResolvedValueOnce({ places: [FAR_PLACE, NEAR_PLACE], fromCache: false })
      .mockResolvedValueOnce({ places: [FAR_PLACE], fromCache: false })
    renderExplorer()
    await findNearPlace()

    await user.click(screen.getByRole('button', { name: 'Autour de moi' }))

    await waitFor(() => expect(mocks.searchPlaces).toHaveBeenCalledTimes(2))
    expect(mocks.searchPlaces.mock.calls[1]?.[0]).toMatchObject({
      center: { latitude: 6.2, longitude: 1.3 },
    })
    expect(mocks.mapProps?.userPosition).toEqual({
      latitude: 6.2,
      longitude: 1.3,
    })
    expect(mocks.mapProps?.target).toMatchObject({
      latitude: 6.2,
      longitude: 1.3,
      zoom: 14,
    })
    expect(
      await screen.findByText('Triés par distance depuis votre position.'),
    ).toBeInTheDocument()
  })

  it('affiche un message clair quand la géolocalisation est refusée', async () => {
    const user = userEvent.setup()
    mocks.getCurrentPosition.mockResolvedValue({ ok: false, reason: 'denied' })
    renderExplorer()
    await findNearPlace()

    await user.click(screen.getByRole('button', { name: 'Autour de moi' }))

    expect(
      await screen.findByText(
        'Accès à votre position refusé. La recherche utilise le centre de la carte.',
      ),
    ).toBeInTheDocument()
    expect(mocks.searchPlaces).toHaveBeenCalledTimes(1)
    expect(mocks.mapProps?.userPosition).toBeNull()
  })

  it('permet d’afficher ou masquer le panneau sur mobile', async () => {
    const user = userEvent.setup()
    renderExplorer()
    await findNearPlace()

    const toggle = screen.getByRole('button', {
      name: 'Afficher les filtres et résultats',
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const content = document.getElementById('explorer-panel-content')
    expect(content).toHaveClass('hidden')

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAccessibleName('Masquer les filtres et résultats')
    expect(content).not.toHaveClass('hidden')
  })
})
