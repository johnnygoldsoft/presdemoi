import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { LANGUAGE_STORAGE_KEY } from './i18n'

vi.mock('./features/map/MapView', () => ({
  MapView: () => <div data-testid="map-view" />,
}))

vi.mock('./services/places', () => ({
  searchPlaces: vi.fn().mockResolvedValue({ places: [], fromCache: false }),
  geocodePlaces: vi.fn().mockResolvedValue([]),
}))

describe('App — coque de l’application', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('affiche l’explorateur en français par défaut', async () => {
    render(<App />)

    expect(screen.getByText('Explorer la carte')).toBeInTheDocument()
    expect(screen.getByText('Santé')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Lomé' })).toBeInTheDocument()
    expect(screen.queryByText('Tech / Wi-Fi')).not.toBeInTheDocument()
    expect(await screen.findByText('Aucun lieu trouvé dans cette zone.')).toBeInTheDocument()
  })

  it('permet de passer l’interface en anglais', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'English' }))

    expect(screen.getByText('Explore the map')).toBeInTheDocument()
    expect(screen.getByText('Health')).toBeInTheDocument()
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })
})
