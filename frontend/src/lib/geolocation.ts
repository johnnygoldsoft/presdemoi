import type { LatLon } from './geo'

const GEOLOCATION_ERROR_CODES = {
  PERMISSION_DENIED: 1,
  POSITION_UNAVAILABLE: 2,
  TIMEOUT: 3,
} as const

export type GeolocationFailure =
  | 'unsupported'
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'error'

export type GeolocationResult =
  | { ok: true; position: LatLon }
  | { ok: false; reason: GeolocationFailure }

/**
 * Récupère la position courante via l'API Geolocation du navigateur,
 * sans jamais rejeter la promesse : renvoie un résultat discriminé.
 */
export function getCurrentPosition(
  options: PositionOptions = {},
): Promise<GeolocationResult> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return Promise.resolve({ ok: false, reason: 'unsupported' })
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          ok: true,
          position: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        })
      },
      (error) => {
        let reason: GeolocationFailure = 'error'
        if (error.code === GEOLOCATION_ERROR_CODES.PERMISSION_DENIED) {
          reason = 'denied'
        } else if (error.code === GEOLOCATION_ERROR_CODES.POSITION_UNAVAILABLE) {
          reason = 'unavailable'
        } else if (error.code === GEOLOCATION_ERROR_CODES.TIMEOUT) {
          reason = 'timeout'
        }
        resolve({ ok: false, reason })
      },
      {
        enableHighAccuracy: false,
        timeout: 10_000,
        maximumAge: 60_000,
        ...options,
      },
    )
  })
}
