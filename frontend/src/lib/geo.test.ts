import { describe, expect, it } from 'vitest'
import { bboxAround, haversineKm } from './geo'

describe('haversineKm', () => {
  it('renvoie 0 pour un même point', () => {
    expect(haversineKm({ latitude: 6.1375, longitude: 1.2125 }, { latitude: 6.1375, longitude: 1.2125 })).toBe(0)
  })

  it('approche 111,2 km pour un degré de latitude', () => {
    const distance = haversineKm(
      { latitude: 0, longitude: 0 },
      { latitude: 1, longitude: 0 },
    )
    expect(distance).toBeGreaterThan(111)
    expect(distance).toBeLessThan(111.3)
  })

  it('donne une distance réaliste entre Lomé et Sotouboua', () => {
    const distance = haversineKm(
      { latitude: 6.1375, longitude: 1.2125 },
      { latitude: 8.5667, longitude: 0.9833 },
    )
    // ~271 km à vol d'oiseau
    expect(distance).toBeGreaterThan(265)
    expect(distance).toBeLessThan(278)
  })

  it('est symétrique', () => {
    const a = { latitude: 6.1375, longitude: 1.2125 }
    const b = { latitude: 8.5667, longitude: 0.9833 }
    expect(haversineKm(a, b)).toBeCloseTo(haversineKm(b, a), 10)
  })
})

describe('bboxAround', () => {
  it('encadre le centre avec un rayon de 3 km', () => {
    const center = { latitude: 6.1375, longitude: 1.2125 }
    const bbox = bboxAround(center, 3)

    expect(bbox.south).toBeLessThan(center.latitude)
    expect(bbox.north).toBeGreaterThan(center.latitude)
    expect(bbox.west).toBeLessThan(center.longitude)
    expect(bbox.east).toBeGreaterThan(center.longitude)

    // Un degré de latitude ≈ 111,2 km → 3 km ≈ 0,027°
    expect(center.latitude - bbox.south).toBeCloseTo(3 / 111.195, 3)
    // Bonus : les coins de la bbox sont plus loin que le rayon (filtrage Haversine requis)
    const cornerDistance = haversineKm(center, {
      latitude: bbox.north,
      longitude: bbox.east,
    })
    expect(cornerDistance).toBeGreaterThan(3)
    expect(cornerDistance).toBeLessThan(4.4)
  })

  it('borne les latitudes aux pôles', () => {
    const bbox = bboxAround({ latitude: 89.99, longitude: 0 }, 5)
    expect(bbox.north).toBeLessThanOrEqual(90)
  })
})
