import {
  ArrowRight,
  ArrowUpRight,
  LoaderCircle,
  MapPin,
  Search,
  X,
} from 'lucide-react'
import { useI18n } from '../../i18n'
import type { OsmApiError } from '../../services/errors'
import type { GeocodeResult } from '../../types/place'

export type SearchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error'

interface PlaceSearchProps {
  query: string
  status: SearchStatus
  results: readonly GeocodeResult[]
  error: OsmApiError | null
  onQueryChange: (value: string) => void
  onSubmit: () => void
  onRetry: () => void
  onSelectResult: (result: GeocodeResult) => void
}

export function PlaceSearch({
  query,
  status,
  results,
  error,
  onQueryChange,
  onSubmit,
  onRetry,
  onSelectResult,
}: PlaceSearchProps) {
  const { t } = useI18n()

  const errorMessage = (() => {
    switch (error?.code) {
      case 'timeout':
        return t('search.errorTimeout')
      case 'network':
        return t('search.errorNetwork')
      case 'rate-limit':
        return t('search.errorRateLimit')
      default:
        return t('search.error')
    }
  })()

  return (
    <div>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        <label
          htmlFor="place-search"
          className="block text-[10px] font-bold uppercase tracking-[0.18em] text-muted"
        >
          {t('search.label')}
        </label>
        <div className="mt-2 flex items-stretch gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              id="place-search"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={t('search.placeholder')}
              autoComplete="off"
              enterKeyHint="search"
              className="h-11 w-full rounded-lg border border-line bg-paper-50 pl-9 pr-11 text-sm text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-muted hover:border-brand-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query !== '' && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label={t('search.clearQuery')}
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-paper-200 hover:text-ink active:scale-95"
              >
                <X className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="submit"
            aria-label={t('search.submit')}
            disabled={status === 'loading' || query.trim() === ''}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-ink px-3.5 text-sm font-semibold text-paper-50 transition-all duration-200 hover:bg-brand-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
          >
            {status === 'loading' ? (
              <LoaderCircle
                className="h-4 w-4 animate-spin"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            ) : (
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            )}
            <span className="hidden sm:inline">{t('search.submit')}</span>
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          {t('search.hint')}
        </p>
      </form>

      {status === 'loading' && (
        <p
          role="status"
          className="motion-fade mt-3 flex items-center gap-2 border-l-2 border-brand-600 bg-brand-50 px-3 py-2.5 text-xs font-medium text-brand-800"
        >
          <LoaderCircle
            className="h-3.5 w-3.5 shrink-0 animate-spin"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          {t('search.loading')}
        </p>
      )}

      {status === 'error' && (
        <div
          role="alert"
          className="motion-fade mt-3 rounded-md border border-clay-200 border-l-2 border-l-clay-600 bg-clay-50 px-3.5 py-2.5 text-xs leading-relaxed text-clay-700"
        >
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-1.5 cursor-pointer font-semibold underline decoration-clay-300 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
          >
            {t('results.retry')}
          </button>
        </div>
      )}

      {status === 'empty' && (
        <p
          role="status"
          className="motion-fade mt-3 border-l-2 border-line bg-paper-100 px-3 py-2.5 text-xs leading-relaxed text-muted"
        >
          {t('search.noResults')}
        </p>
      )}

      {status === 'success' && results.length > 0 && (
        <ul
          aria-label={t('search.resultsLabel')}
          className="motion-rise mt-3 divide-y divide-line/70 overflow-hidden rounded-lg border border-line bg-paper-50 shadow-[0_2px_10px_rgb(22_37_29/0.06)]"
        >
          {results.map((result) => (
            <li key={result.id}>
              <button
                type="button"
                onClick={() => onSelectResult(result)}
                className="group flex w-full cursor-pointer items-start gap-2.5 px-3 py-2.5 text-left text-xs leading-snug text-ink transition-colors duration-150 hover:bg-brand-50"
              >
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay-500"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">{result.displayName}</span>
                <ArrowUpRight
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted/70 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
