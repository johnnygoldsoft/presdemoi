import { afterEach, describe, expect, it, vi } from 'vitest'
import { getCurrentPosition } from './geolocation'

function installGeolocation(
  impl: (
    success: PositionCallback,
    error?: PositionErrorCallback | null,
  ) => void,
): ReturnType<typeof vi.fn> {
  const spy = vi.fn(impl)
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: { getCurrentPosition: spy },
  })
  return spy
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'geolocation')
})

describe('getCurrentPosition', () => {
  it('signale l’absence d’API de géolocalisation', async () => {
    await expect(getCurrentPosition()).resolves.toEqual({
      ok: false,
      reason: 'unsupported',
    })
  })

  it('renvoie la position en cas de succès et applique les options par défaut', async () => {
    const geolocation = installGeolocation((success) => {
      success({
        coords: { latitude: 6.136, longitude: 1.225 },
      } as GeolocationPosition)
    })

    await expect(getCurrentPosition()).resolves.toEqual({
      ok: true,
      position: { latitude: 6.136, longitude: 1.225 },
    })

    const options = geolocation.mock.calls[0]?.[2] as PositionOptions
    expect(options).toMatchObject({
      enableHighAccuracy: false,
      timeout: 10_000,
      maximumAge: 60_000,
    })
  })

  it('permet de personnaliser les options', async () => {
    const geolocation = installGeolocation(() => {})
    void getCurrentPosition({ enableHighAccuracy: true, timeout: 4000 })
    const options = geolocation.mock.calls[0]?.[2] as PositionOptions
    expect(options.enableHighAccuracy).toBe(true)
    expect(options.timeout).toBe(4000)
  })

  it.each<[number, string]>([
    [1, 'denied'],
    [2, 'unavailable'],
    [3, 'timeout'],
    [99, 'error'],
  ])('mappe le code d’erreur %i vers %s', async (code, reason) => {
    installGeolocation((_success, error) => {
      error?.({ code } as GeolocationPositionError)
    })

    await expect(getCurrentPosition()).resolves.toEqual({
      ok: false,
      reason,
    })
  })
})
