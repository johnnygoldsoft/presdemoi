export type ApiErrorCode =
  | 'timeout'
  | 'network'
  | 'http'
  | 'parse'
  | 'rate-limit'
  | 'aborted'

export type ApiService = 'overpass' | 'nominatim'

export class OsmApiError extends Error {
  readonly service: ApiService
  readonly code: ApiErrorCode
  readonly status?: number

  constructor(
    service: ApiService,
    code: ApiErrorCode,
    message: string,
    status?: number,
  ) {
    super(message)
    this.name = 'OsmApiError'
    this.service = service
    this.code = code
    this.status = status
  }
}

export function toApiError(error: unknown, service: ApiService): OsmApiError {
  if (error instanceof OsmApiError) return error
  return new OsmApiError(
    service,
    'network',
    error instanceof Error ? error.message : 'Erreur réseau inconnue',
  )
}
