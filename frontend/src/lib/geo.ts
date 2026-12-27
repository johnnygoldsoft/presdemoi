export interface LatLon {
  latitude: number
  longitude: number
}

export interface Bbox {
  south: number
  west: number
  north: number
  east: number
}

const EARTH_RADIUS_KM = 6371.0088
const DEG_TO_RAD = Math.PI / 180

/**
 * Distance à vol d'oiseau entre deux points (formule de Haversine), en km.
 */
export function haversineKm(a: LatLon, b: LatLon): number {
  const dLat = (b.latitude - a.latitude) * DEG_TO_RAD
  const dLon = (b.longitude - a.longitude) * DEG_TO_RAD
  const lat1 = a.latitude * DEG_TO_RAD
  const lat2 = b.latitude * DEG_TO_RAD

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

/**
 * Emprise géographique (bounding box) couvrant un rayon donné autour d'un point.
 */
export function bboxAround(center: LatLon, radiusKm: number): Bbox {
  const latDelta = radiusKm / EARTH_RADIUS_KM / DEG_TO_RAD
  const cosLat = Math.max(Math.cos(center.latitude * DEG_TO_RAD), 0.01)
  const lonDelta = latDelta / cosLat

  return {
    south: Math.max(-90, center.latitude - latDelta),
    north: Math.min(90, center.latitude + latDelta),
    west: Math.max(-180, center.longitude - lonDelta),
    east: Math.min(180, center.longitude + lonDelta),
  }
}
