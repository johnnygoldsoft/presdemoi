export const RADIUS_OPTIONS = [1, 3, 5] as const

export type RadiusKm = (typeof RADIUS_OPTIONS)[number]

export const DEFAULT_RADIUS_KM: RadiusKm = 3
