import type { Language } from '../i18n'

const LOCALES: Record<Language, string> = {
  fr: 'fr-FR',
  en: 'en-GB',
}

export function formatDistance(km: number, language: Language): string {
  if (!Number.isFinite(km) || km < 0) return '—'
  if (km < 1) {
    const meters = Math.round((km * 1000) / 10) * 10
    return `${meters} m`
  }
  const value = new Intl.NumberFormat(LOCALES[language], {
    maximumFractionDigits: 1,
  }).format(km)
  return `${value} km`
}

export function formatCoordinates(latitude: number, longitude: number): string {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
}
