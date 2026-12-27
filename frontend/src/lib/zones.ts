import type { MessageKey } from '../i18n'

export const ZONE_IDS = ['lome', 'sotouboua'] as const

export type ZoneId = (typeof ZONE_IDS)[number]

export interface Zone {
  id: ZoneId
  labelKey: MessageKey
  descriptionKey: MessageKey
  /** Centre de la ville (WGS84). */
  latitude: number
  longitude: number
  /** Zoom Leaflet conseillé au chargement. */
  zoom: number
}

export const ZONES: readonly Zone[] = [
  {
    id: 'lome',
    labelKey: 'zones.lome',
    descriptionKey: 'zones.lome.description',
    latitude: 6.1375,
    longitude: 1.2125,
    zoom: 12,
  },
  {
    id: 'sotouboua',
    labelKey: 'zones.sotouboua',
    descriptionKey: 'zones.sotouboua.description',
    latitude: 8.5667,
    longitude: 0.9833,
    zoom: 14,
  },
]

export const DEFAULT_ZONE_ID: ZoneId = 'lome'

export function getZone(id: ZoneId): Zone {
  const zone = ZONES.find((item) => item.id === id)
  if (!zone) throw new Error(`Zone inconnue : ${id}`)
  return zone
}
