import { describe, expect, it } from 'vitest'
import { formatCoordinates, formatDistance } from './format'

describe('formatDistance', () => {
  it('affiche les mètres sous 1 km', () => {
    expect(formatDistance(0.16, 'fr')).toBe('160 m')
    expect(formatDistance(0.004, 'fr')).toBe('0 m')
    expect(formatDistance(0.994, 'fr')).toBe('990 m')
  })

  it('affiche les kilomètres avec format localisé', () => {
    expect(formatDistance(1.24, 'fr')).toBe('1,2 km')
    expect(formatDistance(1.24, 'en')).toBe('1.2 km')
    expect(formatDistance(12.6, 'fr')).toBe('12,6 km')
  })

  it('gère les valeurs invalides', () => {
    expect(formatDistance(Number.NaN, 'fr')).toBe('—')
    expect(formatDistance(-1, 'fr')).toBe('—')
  })
})

describe('formatCoordinates', () => {
  it('formate avec 5 décimales', () => {
    expect(formatCoordinates(6.1375, 1.2125)).toBe('6.13750, 1.21250')
  })
})
