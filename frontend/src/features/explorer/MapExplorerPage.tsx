import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Toast, type ToastData } from '../../components/Toast'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { useI18n, type MessageKey } from '../../i18n'
import { CATEGORIES, CATEGORY_IDS, type CategoryId } from '../../lib/categories'
import { copyText } from '../../lib/clipboard'
import { haversineKm, type LatLon } from '../../lib/geo'
import {
  getCurrentPosition,
  type GeolocationFailure,
} from '../../lib/geolocation'
import { DEFAULT_RADIUS_KM, type RadiusKm } from '../../lib/search'
import { DEFAULT_ZONE_ID, getZone, type ZoneId } from '../../lib/zones'
import { toApiError, type OsmApiError } from '../../services/errors'
import { geocodePlaces, searchPlaces } from '../../services/places'
import type { GeocodeResult, Place, PlaceWithDistance } from '../../types/place'
import { FiltersPanel } from '../filters/FiltersPanel'
import { MapView, type MapTarget } from '../map/MapView'
import { PlaceDetails } from '../places/PlaceDetails'
import { PlaceList, type ResultsStatus } from '../places/PlaceList'
import { PlaceSearch, type SearchStatus } from '../search/PlaceSearch'

const INITIAL_ZONE = getZone(DEFAULT_ZONE_ID)
const INITIAL_CENTER: LatLon = {
  latitude: INITIAL_ZONE.latitude,
  longitude: INITIAL_ZONE.longitude,
}
const INITIAL_CATEGORIES: ReadonlySet<CategoryId> = new Set(CATEGORY_IDS)
const AREA_MOVED_THRESHOLD_KM = 0.25

const GEO_MESSAGE_KEYS: Record<GeolocationFailure, MessageKey> = {
  denied: 'geo.denied',
  unavailable: 'geo.unavailable',
  timeout: 'geo.timeout',
  unsupported: 'geo.unsupported',
  error: 'geo.error',
}

export function MapExplorerPage() {
  const { t, language } = useI18n()
  const online = useOnlineStatus()

  // Carte / vue
  const [target, setTarget] = useState<MapTarget>({
    latitude: INITIAL_ZONE.latitude,
    longitude: INITIAL_ZONE.longitude,
    zoom: INITIAL_ZONE.zoom,
    token: 0,
  })
  const targetTokenRef = useRef(0)
  const [mapCenter, setMapCenter] = useState<LatLon>(INITIAL_CENTER)
  const [zoneId, setZoneId] = useState<ZoneId>(DEFAULT_ZONE_ID)

  // Filtres & résultats
  const [selectedCategories, setSelectedCategories] =
    useState<ReadonlySet<CategoryId>>(INITIAL_CATEGORIES)
  const [radiusKm, setRadiusKm] = useState<RadiusKm>(DEFAULT_RADIUS_KM)
  const [searchedCenter, setSearchedCenter] = useState<LatLon | null>(null)
  const [places, setPlaces] = useState<Place[]>([])
  const [status, setStatus] = useState<ResultsStatus>('idle')
  const [error, setError] = useState<OsmApiError | null>(null)
  const [fromCache, setFromCache] = useState(false)
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)
  const [hoveredPlaceId, setHoveredPlaceId] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  // Géolocalisation
  const [userPosition, setUserPosition] = useState<LatLon | null>(null)
  const [originMode, setOriginMode] = useState<'user' | 'area'>('area')
  const [geoLocating, setGeoLocating] = useState(false)
  const [geoMessageKey, setGeoMessageKey] = useState<MessageKey | null>(null)

  // Recherche de lieu (Nominatim)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle')
  const [searchResults, setSearchResults] = useState<GeocodeResult[]>([])
  const [searchError, setSearchError] = useState<OsmApiError | null>(null)
  const searchAbortRef = useRef<AbortController | null>(null)

  // Interface
  const [panelOpen, setPanelOpen] = useState(false)
  const [toast, setToast] = useState<ToastData | null>(null)
  const toastCounter = useRef(0)

  const showToast = useCallback(
    (message: string, tone: ToastData['tone']) => {
      toastCounter.current += 1
      setToast({ id: toastCounter.current, message, tone })
    },
    [],
  )
  const handleToastClose = useCallback(() => setToast(null), [])

  const runSearch = useCallback(
    async (
      center: LatLon,
      categories: ReadonlySet<CategoryId>,
      radius: RadiusKm,
    ) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setSearchedCenter(center)
      setError(null)
      setSelectedPlaceId(null)
      setHoveredPlaceId(null)

      if (categories.size === 0) {
        setPlaces([])
        setFromCache(false)
        setStatus('success')
        return
      }

      setPlaces([])
      setFromCache(false)
      setStatus('loading')

      try {
        const categoryDefinitions = CATEGORIES.filter((category) =>
          categories.has(category.id),
        )
        const result = await searchPlaces({
          center,
          radiusKm: radius,
          categories: categoryDefinitions,
          signal: controller.signal,
        })
        if (controller.signal.aborted) return
        setPlaces(result.places)
        setFromCache(result.fromCache)
        setStatus('success')
      } catch (caught) {
        if (controller.signal.aborted) return
        const apiError = toApiError(caught, 'overpass')
        if (apiError.code === 'aborted') return
        setError(apiError)
        setStatus('error')
      }
    },
    [],
  )

  // Recherche initiale autour de la ville par défaut.
  // Différée d'une microtâche : en StrictMode (développement), le premier effet
  // est annulé avant son exécution, ce qui évite un double appel Overpass.
  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      void runSearch(INITIAL_CENTER, INITIAL_CATEGORIES, DEFAULT_RADIUS_KM)
    })
    return () => {
      cancelled = true
      abortRef.current?.abort()
      searchAbortRef.current?.abort()
    }
  }, [runSearch])

  const handleMoveEnd = useCallback((center: LatLon) => {
    setMapCenter(center)
  }, [])

  const handleToggleCategory = useCallback(
    (id: CategoryId) => {
      const next = new Set(selectedCategories)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      setSelectedCategories(next)
      void runSearch(searchedCenter ?? mapCenter, next, radiusKm)
    },
    [selectedCategories, searchedCenter, mapCenter, radiusKm, runSearch],
  )

  const handleRadiusChange = useCallback(
    (radius: RadiusKm) => {
      if (radius === radiusKm) return
      setRadiusKm(radius)
      void runSearch(searchedCenter ?? mapCenter, selectedCategories, radius)
    },
    [radiusKm, searchedCenter, mapCenter, selectedCategories, runSearch],
  )

  const handleZoneChange = useCallback(
    (id: ZoneId) => {
      if (id === zoneId) return
      const zone = getZone(id)
      const center: LatLon = {
        latitude: zone.latitude,
        longitude: zone.longitude,
      }
      setZoneId(id)
      setOriginMode('area')
      setGeoMessageKey(null)
      setMapCenter(center)
      targetTokenRef.current += 1
      setTarget({ ...center, zoom: zone.zoom, token: targetTokenRef.current })
      void runSearch(center, selectedCategories, radiusKm)
    },
    [zoneId, selectedCategories, radiusKm, runSearch],
  )

  const handleSearchArea = useCallback(() => {
    setOriginMode('area')
    void runSearch(mapCenter, selectedCategories, radiusKm)
  }, [mapCenter, selectedCategories, radiusKm, runSearch])

  const handleRetryArea = useCallback(() => {
    void runSearch(searchedCenter ?? mapCenter, selectedCategories, radiusKm)
  }, [searchedCenter, mapCenter, selectedCategories, radiusKm, runSearch])

  const handleLocate = useCallback(async () => {
    if (geoLocating) return
    setGeoLocating(true)
    setGeoMessageKey(null)
    const result = await getCurrentPosition()
    setGeoLocating(false)

    if (!result.ok) {
      setGeoMessageKey(GEO_MESSAGE_KEYS[result.reason])
      return
    }

    const position = result.position
    setUserPosition(position)
    setOriginMode('user')
    setMapCenter(position)
    targetTokenRef.current += 1
    setTarget({ ...position, zoom: 14, token: targetTokenRef.current })
    await runSearch(position, selectedCategories, radiusKm)
  }, [geoLocating, runSearch, selectedCategories, radiusKm])

  const handleSelectPlace = useCallback((id: string) => {
    setSelectedPlaceId(id)
    setPanelOpen(true)
  }, [])

  const handleBackToResults = useCallback(() => {
    setSelectedPlaceId(null)
  }, [])

  const handleQueryChange = useCallback((value: string) => {
    searchAbortRef.current?.abort()
    setSearchQuery(value)
    setSearchResults([])
    setSearchError(null)
    setSearchStatus('idle')
  }, [])

  const handleSearchSubmit = useCallback(async () => {
    const query = searchQuery.trim()
    if (query === '' || searchStatus === 'loading') return

    searchAbortRef.current?.abort()
    const controller = new AbortController()
    searchAbortRef.current = controller
    setSearchStatus('loading')
    setSearchError(null)
    setSearchResults([])

    try {
      const results = await geocodePlaces(query, language, {
        signal: controller.signal,
      })
      if (controller.signal.aborted) return
      setSearchResults(results)
      setSearchStatus(results.length > 0 ? 'success' : 'empty')
    } catch (caught) {
      if (controller.signal.aborted) return
      const apiError = toApiError(caught, 'nominatim')
      if (apiError.code === 'aborted') return
      setSearchError(apiError)
      setSearchStatus('error')
    }
  }, [searchQuery, searchStatus, language])

  const handleRetrySearch = useCallback(() => {
    void handleSearchSubmit()
  }, [handleSearchSubmit])

  const handleSelectSearchResult = useCallback(
    (result: GeocodeResult) => {
      const center: LatLon = {
        latitude: result.latitude,
        longitude: result.longitude,
      }
      setSearchQuery(result.displayName.split(',')[0]?.trim() ?? result.displayName)
      setSearchResults([])
      setSearchStatus('idle')
      setSearchError(null)
      setOriginMode('area')
      setGeoMessageKey(null)
      setMapCenter(center)
      targetTokenRef.current += 1
      setTarget({ ...center, zoom: 14, token: targetTokenRef.current })
      void runSearch(center, selectedCategories, radiusKm)
    },
    [runSearch, selectedCategories, radiusKm],
  )

  const handleCopyCoordinates = useCallback(
    async (place: Place) => {
      const copied = await copyText(`${place.latitude}, ${place.longitude}`)
      showToast(
        copied ? t('place.copied') : t('place.copyFailed'),
        copied ? 'success' : 'error',
      )
    },
    [showToast, t],
  )

  const referencePoint = useMemo<LatLon>(() => {
    if (originMode === 'user' && userPosition) return userPosition
    return searchedCenter ?? mapCenter
  }, [originMode, userPosition, searchedCenter, mapCenter])

  const sortedPlaces = useMemo<PlaceWithDistance[]>(
    () =>
      places
        .map((place) => ({
          ...place,
          distanceKm: haversineKm(referencePoint, place),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm),
    [places, referencePoint],
  )

  const selectedPlace = useMemo(
    () =>
      selectedPlaceId
        ? (sortedPlaces.find((place) => place.id === selectedPlaceId) ?? null)
        : null,
    [sortedPlaces, selectedPlaceId],
  )

  const areaMoved =
    status !== 'loading' &&
    haversineKm(mapCenter, searchedCenter ?? INITIAL_CENTER) >
      AREA_MOVED_THRESHOLD_KM

  return (
    <main
      id="contenu"
      className="relative flex min-h-0 flex-1 overflow-hidden bg-surface"
    >
      <aside
        aria-label={t('panel.contentLabel')}
        className="absolute inset-x-0 bottom-0 z-[1000] flex max-h-[78dvh] flex-col rounded-t-2xl border-t border-slate-200 bg-white shadow-[0_-8px_30px_rgb(0_0_0/0.16)] lg:static lg:z-auto lg:order-first lg:h-full lg:max-h-none lg:w-[420px] lg:shrink-0 lg:rounded-none lg:border-r lg:border-t-0 lg:shadow-none"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">
              {t('panel.title')}
            </p>
            <p className="truncate text-xs text-muted">
              {t('panel.subtitle')}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                online
                  ? 'bg-brand-50 text-brand-800'
                  : 'bg-amber-100 text-amber-900',
              ].join(' ')}
            >
              <span
                className={[
                  'h-1.5 w-1.5 rounded-full',
                  online ? 'bg-brand-600' : 'bg-amber-600',
                ].join(' ')}
                aria-hidden="true"
              />
              {online ? t('status.online') : t('status.offline')}
            </span>
            <button
              type="button"
              aria-expanded={panelOpen}
              aria-controls="explorer-panel-content"
              aria-label={
                panelOpen ? t('panel.hideContent') : t('panel.showContent')
              }
              onClick={() => setPanelOpen((value) => !value)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-ink transition-colors hover:bg-slate-50 lg:hidden"
            >
              <svg
                className={[
                  'h-4 w-4 transition-transform',
                  panelOpen ? 'rotate-180' : '',
                ].join(' ')}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 15 6-6 6 6" />
              </svg>
            </button>
          </div>
        </div>

        <div
          id="explorer-panel-content"
          className={[
            panelOpen ? 'flex' : 'hidden',
            'min-h-0 flex-1 flex-col overflow-y-auto lg:flex',
          ].join(' ')}
        >
          {!online && (
            <p
              role="status"
              className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs leading-snug text-amber-900"
            >
              {t('status.offlineNotice')}
            </p>
          )}

          <div className="space-y-4 border-b border-slate-200 p-4">
            <PlaceSearch
              query={searchQuery}
              status={searchStatus}
              results={searchResults}
              error={searchError}
              onQueryChange={handleQueryChange}
              onSubmit={() => void handleSearchSubmit()}
              onRetry={handleRetrySearch}
              onSelectResult={handleSelectSearchResult}
            />
            <FiltersPanel
              selectedCategories={selectedCategories}
              onToggleCategory={handleToggleCategory}
              radiusKm={radiusKm}
              onRadiusChange={handleRadiusChange}
              zoneId={zoneId}
              onZoneChange={handleZoneChange}
              onLocate={() => void handleLocate()}
              locating={geoLocating}
              geoMessageKey={geoMessageKey}
              onSearchArea={handleSearchArea}
              areaMoved={areaMoved && selectedPlaceId === null}
              loading={status === 'loading'}
            />
          </div>

          <div className="flex-1 p-4">
            {selectedPlace ? (
              <PlaceDetails
                place={selectedPlace}
                userPosition={userPosition}
                onBack={handleBackToResults}
                onCopyCoordinates={(place) => void handleCopyCoordinates(place)}
              />
            ) : (
              <PlaceList
                status={status}
                places={sortedPlaces}
                hasCategories={selectedCategories.size > 0}
                error={error}
                fromCache={fromCache}
                selectedPlaceId={selectedPlaceId}
                isUserOrigin={originMode === 'user'}
                onSelectPlace={handleSelectPlace}
                onHoverPlace={setHoveredPlaceId}
                onRetry={handleRetryArea}
              />
            )}
          </div>

          <p className="border-t border-slate-100 px-4 py-3 text-[11px] text-muted">
            {t('footer.sources')}
          </p>
        </div>
      </aside>

      <div className="relative min-h-0 flex-1">
        <div
          role="region"
          aria-label={t('map.label')}
          className="absolute inset-0"
        >
          <MapView
            target={target}
            places={sortedPlaces}
            selectedPlaceId={selectedPlaceId}
            hoveredPlaceId={hoveredPlaceId}
            userPosition={userPosition}
            onSelectPlace={handleSelectPlace}
            onMoveEnd={handleMoveEnd}
          />
        </div>

        <div className="pointer-events-none absolute right-3 top-3 z-[800] flex flex-col items-end gap-2">
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="pointer-events-auto rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm transition-colors hover:text-brand-700"
          >
            {t('map.attribution')}
          </a>
          <button
            type="button"
            onClick={() => void handleLocate()}
            disabled={geoLocating}
            aria-label={t('map.locateLabel')}
            title={t('map.locateLabel')}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-800 shadow-md transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {geoLocating ? (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700"
                aria-hidden="true"
              />
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                <circle cx="12" cy="12" r="7" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {toast && <Toast toast={toast} onClose={handleToastClose} />}
    </main>
  )
}
