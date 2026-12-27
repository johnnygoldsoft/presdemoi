import { useCallback } from 'react'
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-ink">{t('results.title')}</h2>
          {status === 'success' && hasCategories && (
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800">
              {countLabel}
            </span>
          )}
          {fromCache && status === 'success' && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {t('results.fromCache')}
            </span>
          )}
        </div>
      </div>

      {status === 'success' && hasCategories && places.length > 0 && (
        <p className="mt-1 text-xs text-muted">
          {isUserOrigin ? t('results.nearMe') : t('results.fromArea')}
        </p>
      )}

      {!hasCategories && (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
          <p className="text-sm text-muted">{t('results.noCategories')}</p>
        </div>
      )}

      {hasCategories && status === 'loading' && (
        <div
          role="status"
          className="mt-5 flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center"
        >
          <span
            className="h-7 w-7 animate-spin rounded-full border-[3px] border-brand-200 border-t-brand-700"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-muted">
            {t('results.loading')}
          </p>
        </div>
      )}

      {hasCategories && status === 'error' && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-center"
        >
          <p className="text-sm font-semibold text-red-900">
            {t('results.error')}
          </p>
          <p className="mt-1 text-xs text-red-800">{errorMessage(error)}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-800"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 0 1 15.3-6.4L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.3 6.4L3 16M3 21v-5h5" />
            </svg>
            {t('results.retry')}
          </button>
        </div>
      )}

      {hasCategories && status === 'success' && places.length === 0 && (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
          <p className="text-sm font-semibold text-ink">{t('results.empty')}</p>
          <p className="mt-1 text-xs text-muted">{t('results.emptyHint')}</p>
        </div>
      )}

      {hasCategories && status === 'success' && places.length > 0 && (
        <ul
          aria-label={t('results.listLabel')}
          className="mt-3 space-y-2"
        >
          {places.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              selected={place.id === selectedPlaceId}
              onSelect={onSelectPlace}
              onHover={onHoverPlace}
            />
          ))}
        </ul>
      )}

      {hasCategories && status === 'idle' && (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
          <p className="text-sm text-muted">{t('filters.areaMoved')}</p>
        </div>
      )}
    </section>
  )
}
