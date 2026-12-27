import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { LANGUAGE_STORAGE_KEY } from './i18n'

describe('App — écran de base', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('affiche la page d’accueil en français par défaut', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: /Trouvez les services essentiels/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Santé')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Lomé' })).toBeInTheDocument()
    expect(screen.queryByText('Tech / Wi-Fi')).not.toBeInTheDocument()
  })

  it('permet de passer l’interface en anglais', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'English' }))

    expect(
      screen.getByRole('heading', { level: 1, name: /Find essential services/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Health')).toBeInTheDocument()
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
  })
})
