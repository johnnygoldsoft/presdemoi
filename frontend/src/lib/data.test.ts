import { describe, expect, it } from 'vitest'
import { CATEGORIES, CATEGORY_IDS, getCategory } from './categories'
import { DEFAULT_ZONE_ID, ZONES, getZone } from './zones'

describe('catégories', () => {
  it('expose les 4 catégories du MVP sans Tech / Wi-Fi', () => {
    expect(CATEGORY_IDS).toEqual(['health', 'banks', 'fuel', 'food'])
    expect(CATEGORIES).toHaveLength(4)
    const allTags = CATEGORIES.flatMap((category) => category.osmFilters)
    expect(allTags).not.toContain('internet_access=wlan')
    expect(allTags).not.toContain('amenity=internet_cafe')
    expect(allTags).toContain('amenity=pharmacy')
    expect(allTags).toContain('amenity=bank')
    expect(allTags).toContain('amenity=fuel')
    expect(allTags).toContain('shop=supermarket')
  })

  it('retrouve une catégorie par identifiant', () => {
    expect(getCategory('health').color).toBe('#a33b33')
    expect(() => getCategory('wifi' as never)).toThrow()
  })
})

describe('zones pilotes', () => {
  it('définit Lomé par défaut et Sotouboua', () => {
    expect(DEFAULT_ZONE_ID).toBe('lome')
    expect(ZONES.map((zone) => zone.id)).toEqual(['lome', 'sotouboua'])
    expect(getZone('lome').latitude).toBeCloseTo(6.1375)
    expect(getZone('sotouboua').longitude).toBeCloseTo(0.9833)
  })
})
