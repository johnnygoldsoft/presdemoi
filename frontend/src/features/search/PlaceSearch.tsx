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
          className="block text-xs font-semibold text-ink"
        >
          {t('search.label')}
        </label>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <input
              id="place-search"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={t('search.placeholder')}
              autoComplete="off"
              enterKeyHint="search"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-8 text-sm text-ink shadow-sm transition-colors placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
            {query !== '' && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label={t('search.clearQuery')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:bg-slate-100 hover:text-ink"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            )}
          </div>
          <button
            type="submit"
            aria-label={t('search.submit')}
            disabled={status === 'loading' || query.trim() === ''}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-ink px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === 'loading' ? (
              <span
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                aria-hidden="true"
              />
            ) : (
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            )}
            <span className="hidden sm:inline">{t('search.submit')}</span>
          </button>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-muted">
          {t('search.hint')}
        </p>
      </form>

      {status === 'loading' && (
        <p
          role="status"
          className="mt-2 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-muted"
        >
          <span
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700"
            aria-hidden="true"
          />
          {t('search.loading')}
        </p>
      )}

      {status === 'error' && (
        <div
          role="alert"
          className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900"
        >
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-1.5 font-semibold underline underline-offset-2 hover:text-red-700"
          >
            {t('results.retry')}
          </button>
        </div>
      )}

      {status === 'empty' && (
        <p
          role="status"
          className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-muted"
        >
          {t('search.noResults')}
        </p>
      )}

      {status === 'success' && results.length > 0 && (
        <ul
          aria-label={t('search.resultsLabel')}
          className="mt-2 space-y-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
        >
          {results.map((result) => (
            <li key={result.id}>
              <button
                type="button"
                onClick={() => onSelectResult(result)}
                className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-ink transition-colors hover:bg-brand-50"
              >
                <svg
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.75" />
                </svg>
                <span>{result.displayName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
