import type { MessageKey } from '../i18n'

export const CATEGORY_IDS = ['health', 'banks', 'fuel', 'food'] as const

export type CategoryId = (typeof CATEGORY_IDS)[number]

export interface CategoryDefinition {
  id: CategoryId
  /** Couleur d'accent (marqueur, icône, liseré de catégorie). */
  color: string
  labelKey: MessageKey
  descriptionKey: MessageKey
  /** Tags Overpass/OSM interrogés pour cette catégorie. */
  osmFilters: readonly string[]
}

/**
 * Catégories du MVP web.
 * La catégorie « Tech / Wi-Fi » a été volontairement retirée du périmètre.
 */
export const CATEGORIES: readonly CategoryDefinition[] = [
  {
    id: 'health',
    color: '#a33b33',
    labelKey: 'categories.health',
    descriptionKey: 'categories.health.description',
    osmFilters: ['amenity=pharmacy', 'amenity=hospital', 'amenity=clinic'],
  },
  {
    id: 'banks',
    color: '#8a641e',
    labelKey: 'categories.banks',
    descriptionKey: 'categories.banks.description',
    osmFilters: ['amenity=bank', 'amenity=atm', 'shop=mobile_money'],
  },
  {
    id: 'fuel',
    color: '#365a73',
    labelKey: 'categories.fuel',
    descriptionKey: 'categories.fuel.description',
    osmFilters: ['amenity=fuel'],
  },
  {
    id: 'food',
    color: '#45663b',
    labelKey: 'categories.food',
    descriptionKey: 'categories.food.description',
    osmFilters: ['shop=supermarket', 'shop=convenience', 'shop=grocery'],
  },
]

export function getCategory(id: CategoryId): CategoryDefinition {
  const category = CATEGORIES.find((item) => item.id === id)
  if (!category) throw new Error(`Catégorie inconnue : ${id}`)
  return category
}
