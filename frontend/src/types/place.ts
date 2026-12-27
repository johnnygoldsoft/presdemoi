import type { CategoryId } from '../lib/categories'

export type OsmElementType = 'node' | 'way' | 'relation'

export interface Place {
  /** Identifiant OSM normalisé, ex. « node/123456789 ». */
  id: string
  osmType: OsmElementType
  osmId: number
  name: string
  category: CategoryId
  latitude: number
  longitude: number
  address?: string
  phone?: string
  hours?: string
  website?: string
}

export interface PlaceWithDistance extends Place {
  distanceKm: number
}

export interface GeocodeResult {
  id: string
  displayName: string
  latitude: number
  longitude: number
  type?: string
}
