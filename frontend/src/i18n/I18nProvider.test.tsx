import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { I18nProvider, LANGUAGE_STORAGE_KEY } from '../i18n'
import { I18nProbe } from '../test/I18nProbe'

describe('I18nProvider', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.lang = ''
  })

  it('démarre en français par défaut', () => {
    render(
      <I18nProvider>
        <I18nProbe />
      </I18nProvider>,
    )

    expect(screen.getByTestId('probe-lang')).toHaveTextContent('fr')
    expect(screen.getByTestId('probe-label')).toHaveTextContent('Santé')
  })

  it('bascule en anglais et mémorise le choix', async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider>
        <I18nProbe />
      </I18nProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Passer en anglais' }))

    expect(screen.getByTestId('probe-lang')).toHaveTextContent('en')
    expect(screen.getByTestId('probe-label')).toHaveTextContent('Health')
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('relit la langue mémorisée au démarrage', () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en')
    render(
      <I18nProvider>
        <I18nProbe />
      </I18nProvider>,
    )

    expect(screen.getByTestId('probe-lang')).toHaveTextContent('en')
    expect(screen.getByTestId('probe-label')).toHaveTextContent('Health')
  })
})
