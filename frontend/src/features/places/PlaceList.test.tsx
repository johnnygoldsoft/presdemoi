import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n'
import { OsmApiError, type ApiErrorCode } from '../../services/errors'
import type { PlaceWithDistance } from '../../types/place'
import { PlaceList, type ResultsStatus } from './PlaceList'

const NEAR: PlaceWithDistance = {
  id: 'node/1',
  osmType: 'node',
  osmId: 1,
  name: 'Pharmacie proche',
  category: 'health',
  latitude: 6.139,
  longitude: 1.2125,
  distanceKm: 0.17,
}

const FAR: PlaceWithDistance = {
  id: 'node/2',
  osmType: 'node',
  osmId: 2,
  name: 'Station lointaine',
  category: 'fuel',
  latitude: 6.16,
  longitude: 1.2125,
  distanceKm: 2.5,
}

interface RenderOptions {
  status?: ResultsStatus
  places?: readonly PlaceWithDistance[]
  hasCategories?: boolean
  error?: OsmApiError | null
  fromCache?: boolean
  selectedPlaceId?: string | null
  isUserOrigin?: boolean
}

function renderList(options: RenderOptions = {}) {
  const props = {
    status: options.status ?? ('success' as ResultsStatus),
    places: options.places ?? [],
    hasCategories: options.hasCategories ?? true,
    error: options.error ?? null,
    fromCache: options.fromCache ?? false,
    selectedPlaceId: options.selectedPlaceId ?? null,
    isUserOrigin: options.isUserOrigin ?? false,
    onSelectPlace: vi.fn(),
    onHoverPlace: vi.fn(),
    onRetry: vi.fn(),
  }

  render(
    <I18nProvider>
      <PlaceList {...props} />
    </I18nProvider>,
  )

  return props
}

describe('PlaceList', () => {
  it('affiche les lieux, leur distance et permet d’en sélectionner un', async () => {
    const user = userEvent.setup()
    const props = renderList({
      places: [NEAR, FAR],
      selectedPlaceId: 'node/2',
      fromCache: true,
      isUserOrigin: true,
    })

    expect(screen.getByText('2 lieux')).toBeInTheDocument()
    expect(screen.getByText('Résultats en cache')).toBeInTheDocument()
    expect(
      screen.getByText('Triés par distance depuis votre position.'),
    ).toBeInTheDocument()

    const items = within(
      screen.getByRole('list', { name: 'Liste des lieux' }),
    ).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Pharmacie proche')
    expect(items[0]).toHaveTextContent('170 m')
    expect(items[1]).toHaveTextContent('Station lointaine')
    expect(items[1]).toHaveTextContent('2,5 km')

    const farButton = screen.getByRole('button', { name: /Station lointaine/ })
    expect(farButton).toHaveAttribute('aria-current', 'true')

    await user.click(screen.getByRole('button', { name: /Pharmacie proche/ }))
    expect(props.onSelectPlace).toHaveBeenCalledWith('node/1')

    await user.hover(farButton)
    expect(props.onHoverPlace).toHaveBeenCalledWith('node/2')
    await user.unhover(farButton)
    expect(props.onHoverPlace).toHaveBeenLastCalledWith(null)
  })

  it('accorde le libellé au singulier pour un seul lieu', () => {
    renderList({ places: [NEAR] })
    expect(screen.getByText('1 lieu')).toBeInTheDocument()
    expect(screen.getByText('Triés par distance depuis le centre de recherche.')).toBeInTheDocument()
  })

  it('affiche un état de chargement', () => {
    renderList({ status: 'loading' })
    expect(screen.getByRole('status')).toHaveTextContent(
      'Recherche des lieux à proximité…',
    )
    expect(screen.queryByRole('list', { name: 'Liste des lieux' })).not.toBeInTheDocument()
  })

  it('affiche l’état vide avec une suggestion', () => {
    renderList({ places: [] })
    expect(screen.getByText('Aucun lieu trouvé dans cette zone.')).toBeInTheDocument()
    expect(
      screen.getByText('Essayez d’élargir le rayon ou de choisir d’autres catégories.'),
    ).toBeInTheDocument()
  })

  it('demande de sélectionner au moins une catégorie', () => {
    renderList({ hasCategories: false, status: 'success' })
    expect(
      screen.getByText(
        'Sélectionnez au moins une catégorie pour lancer la recherche.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it.each<[ApiErrorCode, string]>([
    ['timeout', 'Overpass met trop de temps à répondre. Réessayez dans un instant.'],
    [
      'network',
      'Connexion indisponible. Vérifiez votre réseau puis réessayez.',
    ],
    [
      'rate-limit',
      'Le service Overpass est momentanément surchargé. Réessayez dans quelques secondes.',
    ],
    ['http', 'Une erreur est survenue lors de la récupération des lieux.'],
  ])('mappe l’erreur %s vers un message clair et permet de réessayer', async (code, expected) => {
    const user = userEvent.setup()
    const props = renderList({
      status: 'error',
      error: new OsmApiError('overpass', code, 'Erreur de test'),
    })

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Impossible de récupérer les lieux pour le moment.')
    expect(alert).toHaveTextContent(expected)

    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(props.onRetry).toHaveBeenCalledTimes(1)
  })
})
