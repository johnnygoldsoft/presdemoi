import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n'
import type { PlaceWithDistance } from '../../types/place'
import { PlaceDetails } from './PlaceDetails'

const place: PlaceWithDistance = {
  id: 'node/1',
  osmType: 'node',
  osmId: 1,
  name: 'Pharmacie du Port',
  category: 'health',
  latitude: 6.14,
  longitude: 1.21,
  distanceKm: 0.32,
  address: '12 Boulevard du 13 Janvier, Lomé',
  phone: '+228 22 00 00 00',
  hours: 'Mo-Sa 08:00-20:00',
  website: 'clinique.example',
}

function renderDetails(
  overrides: Partial<PlaceWithDistance> = {},
  props: Partial<Parameters<typeof PlaceDetails>[0]> = {},
) {
  const onBack = vi.fn()
  const onCopyCoordinates = vi.fn()
  render(
    <I18nProvider>
      <PlaceDetails
        place={{ ...place, ...overrides }}
        userPosition={null}
        onBack={onBack}
        onCopyCoordinates={onCopyCoordinates}
        {...props}
      />
    </I18nProvider>,
  )
  return { onBack, onCopyCoordinates }
}

describe('PlaceDetails', () => {
  it('affiche les informations du lieu et les actions', () => {
    const { onBack, onCopyCoordinates } = renderDetails()
    const user = userEvent.setup()

    expect(
      screen.getByRole('heading', { level: 2, name: 'Pharmacie du Port' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Santé')).toBeInTheDocument()
    expect(screen.getByText('320 m')).toBeInTheDocument()
    expect(screen.getByText('12 Boulevard du 13 Janvier, Lomé')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '+228 22 00 00 00' })).toHaveAttribute(
      'href',
      'tel:+22822000000',
    )
    expect(screen.getByText('Mo-Sa 08:00-20:00')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'clinique.example' })).toHaveAttribute(
      'href',
      'https://clinique.example/',
    )
    expect(screen.getByText('6.14000, 1.21000')).toBeInTheDocument()

    const copyButton = screen.getByRole('button', { name: 'Copier les coordonnées' })
    expect(copyButton).toBeInTheDocument()
    expect(onCopyCoordinates).not.toHaveBeenCalled()
    return user.click(copyButton).then(() => {
      expect(onCopyCoordinates).toHaveBeenCalledWith(expect.objectContaining({ id: 'node/1' }))
      return user.click(screen.getByRole('button', { name: 'Retour aux résultats' }))
    }).then(() => {
      expect(onBack).toHaveBeenCalledTimes(1)
    })
  })

  it('construit les liens d’itinéraire sans position utilisateur', () => {
    renderDetails()

    const googleLink = screen.getByRole('link', { name: 'Google Maps' })
    const googleUrl = new URL(googleLink.getAttribute('href') ?? '')
    expect(googleUrl.origin + googleUrl.pathname).toBe('https://www.google.com/maps/dir/')
    expect(googleUrl.searchParams.get('api')).toBe('1')
    expect(googleUrl.searchParams.get('destination')).toBe('6.14,1.21')
    expect(googleUrl.searchParams.get('origin')).toBeNull()

    const osmLink = screen.getByRole('link', { name: 'OpenStreetMap' })
    expect(osmLink.getAttribute('href')).toBe(
      'https://www.openstreetmap.org/directions?to=6.14%2C1.21',
    )

    expect(screen.getByRole('link', { name: 'Voir sur OpenStreetMap' })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/node/1',
    )
  })

  it('ajoute l’origine quand la position utilisateur est connue', () => {
    renderDetails({}, { userPosition: { latitude: 6.1375, longitude: 1.2125 } })

    const googleUrl = new URL(
      screen.getByRole('link', { name: 'Google Maps' }).getAttribute('href') ?? '',
    )
    expect(googleUrl.searchParams.get('origin')).toBe('6.1375,1.2125')
    expect(googleUrl.searchParams.get('destination')).toBe('6.14,1.21')

    expect(screen.getByRole('link', { name: 'OpenStreetMap' }).getAttribute('href')).toBe(
      'https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=6.1375%2C1.2125%3B6.14%2C1.21',
    )
  })

  it('affiche un état sans détails et un nom de repli', () => {
    renderDetails({
      name: '',
      address: undefined,
      phone: undefined,
      hours: undefined,
      website: undefined,
    })

    expect(screen.getByRole('heading', { level: 2, name: 'Lieu sans nom' })).toBeInTheDocument()
    expect(
      screen.getByText('Aucune information complémentaire dans OpenStreetMap.'),
    ).toBeInTheDocument()
  })

  it('ignore les URL de site web dangereuses', () => {
    renderDetails({ website: 'javascript:alert(1)', phone: undefined, hours: undefined, address: undefined })
    expect(screen.queryByText('Site web')).not.toBeInTheDocument()
    expect(
      screen.getByText('Aucune information complémentaire dans OpenStreetMap.'),
    ).toBeInTheDocument()
  })
})
