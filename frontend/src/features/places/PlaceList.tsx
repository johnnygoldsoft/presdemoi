import { useCallback } from 'react'
import {
  AlertTriangle,
  Database,
  Info,
  ListFilter,
  LoaderCircle,
  MapPinOff,
  RotateCcw,
} from 'lucide-react'
import { useI18n } from '../../i18n'
import type { OsmApiError } from '../../services/errors'
import type { PlaceWithDistance } from '../../types/place'
import { PlaceCard } from './PlaceCard'

export type ResultsStatus = 'idle' | 'loading' | 'success' | 'error'

interface PlaceListProps {
  status: ResultsStatus
  places: readonly PlaceWithDistance[]
  hasCategories: boolean
  error: OsmApiError | null
  fromCache: boolean
  selectedPlaceId: string | null
  isUserOrigin: boolean
  onSelectPlace: (id: string) => void
  onHoverPlace?: (id: string | null) => void
  onRetry: () => void
}

export function PlaceList({
  status,
  places,
  hasCategories,
  error,
  fromCache,
  selectedPlaceId,
  isUserOrigin,
  onSelectPlace,
  onHoverPlace,
  onRetry,
}: PlaceListProps) {
  const { t } = useI18n()

  const errorMessage = useCallback(
    (apiError: OsmApiError | null): string => {
      switch (apiError?.code) {
        case 'timeout':
          return t('results.errorTimeout')
        case 'network':
          return t('results.errorNetwork')
        case 'rate-limit':
          return t('results.errorRateLimit')
        case undefined:
          return t('results.error')
        default:
          return t('results.errorGeneric')
      }
    },
    [t],
  )

  const count = places.length
  const countLabel =
    count === 1
      ? t('results.countOne', { count })
      : t('results.countMany', { count })

  return (
    <section aria-label={t('results.title')}>
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1.5">
        <div className="flex items-baseline gap-2">
          <span
            className="font-serif text-sm italic leading-none text-clay-600"
            aria-hidden="true"
          >
            02
          </span>
          <h2 className="font-serif text-[22px] font-semibold leading-none tracking-[-0.015em] text-ink">
            {t('results.title')}
          </h2>
          {status === 'success' && hasCategories && (
            <span className="ml-1 text-xs font-semibold text-muted">
              {countLabel}
            </span>
          )}
        </div>
        {fromCache && status === 'success' && (
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
            <Database
              className="h-3.5 w-3.5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {t('results.fromCache')}
          </span>
        )}
      </div>

      {status === 'success' && hasCategories && places.length > 0 && (
        <p className="mt-1.5 text-xs text-muted">
          {isUserOrigin ? t('results.nearMe') : t('results.fromArea')}
        </p>
      )}

      {!hasCategories && (
        <div className="motion-rise mt-5 flex items-start gap-3 rounded-lg border border-line bg-paper-50 px-4 py-5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper-200 text-clay-600"
            aria-hidden="true"
          >
            <ListFilter className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <p className="pt-1.5 text-sm leading-relaxed text-muted">
            {t('results.noCategories')}
          </p>
        </div>
      )}

      {hasCategories && status === 'loading' && (
        <div role="status" className="mt-5">
          <div className="flex items-center gap-2 text-sm font-medium text-muted">
            <LoaderCircle
              className="h-4 w-4 animate-spin text-brand-700"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            {t('results.loading')}
          </div>
          <div
            className="mt-4 space-y-2"
            aria-hidden="true"
          >
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="motion-pulse flex items-center gap-3 rounded-lg border border-line bg-paper-50 px-3 py-3"
                style={{ animationDelay: `${item * 140}ms` }}
              >
                <span className="h-10 w-10 shrink-0 rounded-lg bg-paper-200" />
                <span className="min-w-0 flex-1 space-y-2">
                  <span className="block h-2.5 w-2/3 rounded-sm bg-paper-200" />
                  <span className="block h-2 w-1/2 rounded-sm bg-paper-200" />
                </span>
                <span className="h-2.5 w-10 shrink-0 rounded-sm bg-paper-200" />
              </div>
            ))}
          </div>
        </div>
      )}

      {hasCategories && status === 'error' && (
        <div
          role="alert"
          className="motion-rise mt-5 rounded-lg border border-clay-200 border-l-2 border-l-clay-600 bg-clay-50 p-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-1 h-4 w-4 shrink-0 text-clay-600"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <div>
              <p className="font-serif text-lg font-semibold leading-snug text-clay-700">
                {t('results.error')}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-clay-700/85">
                {errorMessage(error)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-clay-600 px-4 text-sm font-semibold text-paper-50 transition-all duration-200 hover:bg-clay-700 active:scale-[0.98]"
          >
            <RotateCcw
              className="h-4 w-4"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            {t('results.retry')}
          </button>
        </div>
      )}

      {hasCategories && status === 'success' && places.length === 0 && (
        <div className="motion-rise mt-5 rounded-lg border border-line bg-paper-50 px-5 py-7 text-center">
          <span
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-paper-200 text-muted"
            aria-hidden="true"
          >
            <MapPinOff className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
          <p className="mt-3 font-serif text-lg font-semibold leading-snug text-ink">
            {t('results.empty')}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {t('results.emptyHint')}
          </p>
        </div>
      )}

      {hasCategories && status === 'success' && places.length > 0 && (
        <ul
          aria-label={t('results.listLabel')}
          className="mt-4 divide-y divide-line/70 overflow-hidden rounded-lg border border-line bg-paper-50"
        >
          {places.map((place, index) => (
            <PlaceCard
              key={place.id}
              place={place}
              selected={place.id === selectedPlaceId}
              index={index}
              onSelect={onSelectPlace}
              onHover={onHoverPlace}
            />
          ))}
        </ul>
      )}

      {hasCategories && status === 'idle' && (
        <div className="motion-rise mt-5 flex items-start gap-2.5 rounded-lg border border-line bg-paper-50 px-4 py-4 text-sm leading-relaxed text-muted">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-clay-600"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <p>{t('filters.areaMoved')}</p>
        </div>
      )}
    </section>
  )
}
