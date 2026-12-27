import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronUp,
  Compass,
  Database,
  LocateFixed,
  LoaderCircle,
  WifiOff,
} from 'lucide-react'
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
  const panelContentRef = useRef<HTMLDivElement | null>(null)
  const resultsRef = useRef<HTMLDivElement | null>(null)
  const previousSelectionRef = useRef<string | null>(null)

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

  // Rend la fiche (ou la liste au retour) visible en tête du panneau, surtout
  // sur mobile où les filtres occupent presque toute la hauteur du feuillet.
  useEffect(() => {
    const content = panelContentRef.current
    const results = resultsRef.current
    const selectionChanged = previousSelectionRef.current !== selectedPlaceId
    previousSelectionRef.current = selectedPlaceId
    if (!content || !results) return
    if (!selectionChanged && !(panelOpen && selectedPlaceId !== null)) return
    if (content.offsetParent === null) return
    const delta =
      results.getBoundingClientRect().top - content.getBoundingClientRect().top
    content.scrollTop = Math.max(0, content.scrollTop + delta)
  }, [selectedPlaceId, panelOpen])

  const zoneName = t(getZone(zoneId).labelKey)
  const radiusLabel = t('filters.radiusValue', { km: radiusKm })

  return (
    <main
      id="contenu"
      className="relative flex min-h-0 flex-1 overflow-hidden bg-paper-100"
    >
      <aside
        aria-label={t('panel.contentLabel')}
        className="motion-fade absolute inset-x-0 bottom-0 z-[1000] flex max-h-[82dvh] flex-col overflow-hidden rounded-t-2xl border-t border-line bg-paper-50 shadow-[0_-12px_40px_rgb(22_37_29/0.18)] lg:static lg:z-auto lg:order-first lg:h-full lg:max-h-none lg:w-[440px] lg:shrink-0 lg:rounded-none lg:border-r lg:border-t-0 lg:shadow-none"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="hidden h-9 w-0.5 shrink-0 bg-clay-500 sm:block"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h1 className="truncate font-serif text-[22px] font-semibold leading-tight tracking-[-0.015em] text-ink">
                {t('panel.title')}
              </h1>
              <p className="mt-0.5 truncate text-[11px] text-muted">
                {t('panel.subtitle')}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className={[
                'inline-flex items-center gap-1.5 text-[11px] font-semibold',
                online ? 'text-brand-700' : 'text-clay-700',
              ].join(' ')}
            >
              <span
                className={[
                  'h-1.5 w-1.5 rounded-full',
                  online ? 'bg-brand-600' : 'bg-clay-500',
                ].join(' ')}
                aria-hidden="true"
              />
              {online ? t('status.online') : t('status.offline')}
            </span>
            <span className="h-5 w-px bg-line" aria-hidden="true" />
            <button
              type="button"
              aria-expanded={panelOpen}
              aria-controls="explorer-panel-content"
              aria-label={
                panelOpen ? t('panel.hideContent') : t('panel.showContent')
              }
              onClick={() => setPanelOpen((value) => !value)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-paper-50 text-ink transition-colors duration-200 hover:border-brand-300 hover:bg-brand-50 active:scale-95 lg:hidden"
            >
              <ChevronUp
                className={[
                  'h-4 w-4 transition-transform duration-300',
                  panelOpen ? 'rotate-180' : '',
                ].join(' ')}
                strokeWidth={1.9}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div
          id="explorer-panel-content"
          ref={panelContentRef}
          className={[
            panelOpen ? 'explorer-panel-content is-open flex' : 'hidden',
            'min-h-0 flex-1 flex-col overflow-y-auto lg:flex',
          ].join(' ')}
        >
          {!online && (
            <p
              role="status"
              className="motion-fade flex items-start gap-2.5 border-b border-clay-200 bg-clay-50 px-4 py-3 text-xs leading-relaxed text-clay-700 sm:px-5"
            >
              <WifiOff
                className="mt-0.5 h-4 w-4 shrink-0"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{t('status.offlineNotice')}</span>
            </p>
          )}

          <div className="space-y-5 border-b border-line px-4 py-5 sm:px-5">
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

          <div ref={resultsRef} className="flex-1 px-4 py-5 sm:px-5">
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

          <p className="flex items-center gap-2 border-t border-line px-4 py-3 text-[11px] text-muted sm:px-5">
            <Database
              className="h-3.5 w-3.5 shrink-0 text-clay-600"
              strokeWidth={1.8}
              aria-hidden="true"
            />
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

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-[92px] z-[800] hidden items-center gap-2 rounded-md border border-line bg-paper-50/95 px-3 py-2 shadow-[0_2px_8px_rgb(22_37_29/0.08)] sm:flex"
        >
          <Compass
            className="h-3.5 w-3.5 text-clay-600"
            strokeWidth={1.75}
          />
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink">
            {zoneName}
          </span>
          <span className="h-3 w-px bg-line" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            {radiusLabel}
          </span>
        </div>

        <div className="pointer-events-none absolute right-3 top-3 z-[800] flex flex-col items-end gap-2">
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="pointer-events-auto rounded-md border border-line/80 bg-paper-50/95 px-2.5 py-1.5 text-[10px] font-medium text-muted shadow-[0_1px_4px_rgb(22_37_29/0.08)] transition-colors duration-200 hover:text-brand-800"
          >
            {t('map.attribution')}
          </a>
          <button
            type="button"
            onClick={() => void handleLocate()}
            disabled={geoLocating}
            aria-label={t('map.locateLabel')}
            title={t('map.locateLabel')}
            className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-line bg-paper-50 text-ink shadow-[0_2px_8px_rgb(22_37_29/0.12)] transition-all duration-200 hover:border-brand-300 hover:bg-brand-50 active:scale-95 disabled:cursor-wait disabled:opacity-60"
          >
            {geoLocating ? (
              <LoaderCircle
                className="h-5 w-5 animate-spin text-brand-700"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            ) : (
              <LocateFixed
                className="h-5 w-5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>

      {toast && <Toast toast={toast} onClose={handleToastClose} />}
    </main>
  )
}
