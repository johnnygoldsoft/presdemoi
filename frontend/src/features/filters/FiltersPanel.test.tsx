import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n'
import { CATEGORY_IDS, type CategoryId } from '../../lib/categories'
import type { RadiusKm } from '../../lib/search'
import type { ZoneId } from '../../lib/zones'
import { FiltersPanel } from './FiltersPanel'

interface RenderOptions {
  selectedCategories?: ReadonlySet<CategoryId>
  radiusKm?: RadiusKm
  zoneId?: ZoneId
  locating?: boolean
  geoMessageKey?: Parameters<typeof FiltersPanel>[0]['geoMessageKey']
  areaMoved?: boolean
  loading?: boolean
}

function renderFilters(options: RenderOptions = {}) {
  const props = {
    selectedCategories:
      options.selectedCategories ?? new Set<CategoryId>(CATEGORY_IDS),
    onToggleCategory: vi.fn(),
    radiusKm: options.radiusKm ?? (3 as RadiusKm),
    onRadiusChange: vi.fn(),
    zoneId: options.zoneId ?? ('lome' as ZoneId),
    onZoneChange: vi.fn(),
    onLocate: vi.fn(),
    locating: options.locating ?? false,
    geoMessageKey: options.geoMessageKey ?? null,
    onSearchArea: vi.fn(),
    areaMoved: options.areaMoved ?? false,
    loading: options.loading ?? false,
  }

  render(
    <I18nProvider>
      <FiltersPanel {...props} />
    </I18nProvider>,
  )

  return props
}

describe('FiltersPanel', () => {
  it('affiche les 4 catégories du MVP et permet de les basculer', async () => {
    const user = userEvent.setup()
    const props = renderFilters({
      selectedCategories: new Set<CategoryId>(['health', 'food']),
    })

    const categoryButtons = withinGroup('Catégories')
    expect(categoryButtons).toHaveLength(4)
    expect(screen.queryByText('Tech / Wi-Fi')).not.toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Santé' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(
      screen.getByRole('button', { name: 'Banques & transfert' }),
    ).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Carburant' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Alimentation' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('button', { name: 'Banques & transfert' }))
    expect(props.onToggleCategory).toHaveBeenCalledWith('banks')

    await user.click(screen.getByRole('button', { name: 'Alimentation' }))
    expect(props.onToggleCategory).toHaveBeenCalledWith('food')
  })

  it('propose les rayons 1, 3 et 5 km avec 3 km sélectionné par défaut', async () => {
    const user = userEvent.setup()
    const props = renderFilters()

    const radiusGroup = withinGroup('Rayon de recherche')
    expect(radiusGroup.map((button) => button.textContent)).toEqual([
      '1 km',
      '3 km',
      '5 km',
    ])
    expect(screen.getByRole('button', { name: '3 km' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('button', { name: '5 km' }))
    expect(props.onRadiusChange).toHaveBeenCalledWith(5)

    await user.click(screen.getByRole('button', { name: '1 km' }))
    expect(props.onRadiusChange).toHaveBeenCalledWith(1)
  })

  it('permet de changer de ville', async () => {
    const user = userEvent.setup()
    const props = renderFilters()

    const select = screen.getByLabelText('Ville')
    expect(select).toHaveValue('lome')
    expect(
      screen.getByRole('option', { name: 'Sotouboua' }),
    ).toBeInTheDocument()

    await user.selectOptions(select, 'sotouboua')
    expect(props.onZoneChange).toHaveBeenCalledWith('sotouboua')
  })

  it('lance la recherche dans la zone et la géolocalisation', async () => {
    const user = userEvent.setup()
    const props = renderFilters()

    await user.click(
      screen.getByRole('button', { name: 'Rechercher dans cette zone' }),
    )
    expect(props.onSearchArea).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Autour de moi' }))
    expect(props.onLocate).toHaveBeenCalledTimes(1)
  })

  it('signale un déplacement de carte et un chargement en cours', () => {
    renderFilters({ areaMoved: true })
    expect(
      screen.getByText(
        'La carte a bougé : relancez la recherche pour explorer cette zone.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Rechercher dans cette zone' }),
    ).toBeEnabled()
  })

  it('désactive les actions pendant le chargement', () => {
    renderFilters({ loading: true, locating: true })

    const searchButton = screen.getByRole('button', {
      name: 'Recherche en cours…',
    })
    expect(searchButton).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Localisation…' })).toBeDisabled()
  })

  it('affiche le message d’erreur de géolocalisation', () => {
    renderFilters({ geoMessageKey: 'geo.denied' })
    expect(
      screen.getByText(
        'Accès à votre position refusé. La recherche utilise le centre de la carte.',
      ),
    ).toBeInTheDocument()
  })
})

function withinGroup(name: string): HTMLElement[] {
  const group = screen.getByRole('group', { name })
  return Array.from(group.querySelectorAll('button'))
}
