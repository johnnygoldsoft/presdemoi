import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n'
import { OsmApiError } from '../../services/errors'
import type { GeocodeResult } from '../../types/place'
import { PlaceSearch } from './PlaceSearch'

const results: GeocodeResult[] = [
  { id: '1', displayName: 'Bè, Lomé, Togo', latitude: 6.13, longitude: 1.22 },
  { id: '2', displayName: 'Aflao, Togo', latitude: 6.1, longitude: 1.18 },
]

function renderSearch(overrides: Partial<Parameters<typeof PlaceSearch>[0]> = {}) {
  const props = {
    query: 'Bè',
    status: 'idle' as const,
    results: [] as GeocodeResult[],
    error: null,
    onQueryChange: vi.fn(),
    onSubmit: vi.fn(),
    onRetry: vi.fn(),
    onSelectResult: vi.fn(),
    ...overrides,
  }
  render(
    <I18nProvider>
      <PlaceSearch {...props} />
    </I18nProvider>,
  )
  return props
}

describe('PlaceSearch', () => {
  it('soumet uniquement via le bouton ou Entrée', async () => {
    const user = userEvent.setup()
    const props = renderSearch()

    expect(props.onSubmit).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Rechercher' }))
    expect(props.onSubmit).toHaveBeenCalledTimes(1)

    const input = screen.getByRole('searchbox', {
      name: 'Rechercher un quartier ou une rue',
    })
    await user.type(input, '{Enter}')
    expect(props.onSubmit).toHaveBeenCalledTimes(2)

    await user.type(input, 'x')
    expect(props.onQueryChange).toHaveBeenCalled()
  })

  it('désactive la soumission quand la requête est vide ou en cours', () => {
    renderSearch({ query: '   ' })
    expect(screen.getByRole('button', { name: 'Rechercher' })).toBeDisabled()
  })

  it('désactive la soumission pendant le chargement', () => {
    renderSearch({ status: 'loading' })
    expect(screen.getByRole('button', { name: 'Rechercher' })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Recherche du lieu…')
  })

  it('affiche les résultats et permet d’en choisir un', async () => {
    const user = userEvent.setup()
    const props = renderSearch({ status: 'success', results })

    const list = screen.getByRole('list', { name: 'Lieux trouvés' })
    const option = screen.getByRole('button', { name: 'Aflao, Togo' })
    expect(list).toBeInTheDocument()

    await user.click(option)
    expect(props.onSelectResult).toHaveBeenCalledWith(results[1])
  })

  it('affiche l’état vide', () => {
    renderSearch({ status: 'empty' })
    expect(
      screen.getByText('Aucun lieu trouvé. Précisez le quartier ou la ville.'),
    ).toBeInTheDocument()
  })

  it('affiche l’erreur et un bouton de nouvelle tentative', async () => {
    const user = userEvent.setup()
    const props = renderSearch({
      status: 'error',
      error: new OsmApiError('nominatim', 'timeout', 'Délai dépassé'),
    })

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Le service de recherche de lieu met trop de temps à répondre. Réessayez dans un instant.',
    )
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(props.onRetry).toHaveBeenCalledTimes(1)
  })

  it('propose d’effacer la requête', async () => {
    const user = userEvent.setup()
    const props = renderSearch()
    await user.click(screen.getByRole('button', { name: 'Effacer la recherche' }))
    expect(props.onQueryChange).toHaveBeenCalledWith('')
  })
})
