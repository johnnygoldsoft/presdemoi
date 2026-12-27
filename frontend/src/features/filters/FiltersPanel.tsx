import { useI18n, type MessageKey } from '../../i18n'
import { CATEGORIES, type CategoryId } from '../../lib/categories'
import { RADIUS_OPTIONS, type RadiusKm } from '../../lib/search'
import { ZONES, type ZoneId } from '../../lib/zones'

interface FiltersPanelProps {
  selectedCategories: ReadonlySet<CategoryId>
  onToggleCategory: (id: CategoryId) => void
  radiusKm: RadiusKm
  onRadiusChange: (km: RadiusKm) => void
  zoneId: ZoneId
  onZoneChange: (id: ZoneId) => void
  onLocate: () => void
  locating: boolean
  geoMessageKey: MessageKey | null
  onSearchArea: () => void
  areaMoved: boolean
  loading: boolean
}

export function FiltersPanel({
  selectedCategories,
  onToggleCategory,
  radiusKm,
  onRadiusChange,
  zoneId,
  onZoneChange,
  onLocate,
  locating,
  geoMessageKey,
  onSearchArea,
  areaMoved,
  loading,
}: FiltersPanelProps) {
  const { t } = useI18n()

  return (
    <div className="space-y-4">
      <div>
        <h2
          id="filters-categories-label"
          className="text-xs font-semibold uppercase tracking-[0.14em] text-muted"
        >
          {t('filters.categories')}
        </h2>
        <div
          role="group"
          aria-labelledby="filters-categories-label"
          className="mt-2 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategories.has(category.id)
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                title={t(category.descriptionKey)}
                onClick={() => onToggleCategory(category.id)}
                className={[
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                  active
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-slate-200 bg-white text-muted hover:border-brand-200 hover:text-ink',
                ].join(' ')}
                style={active ? { backgroundColor: category.color } : undefined}
              >
                <span
                  className={[
                    'h-2 w-2 rounded-full',
                    active ? 'bg-white/90' : '',
                  ].join(' ')}
                  style={active ? undefined : { backgroundColor: category.color }}
                  aria-hidden="true"
                />
                {t(category.labelKey)}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <span
            id="filters-radius-label"
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted"
          >
            {t('filters.radius')}
          </span>
          <div
            role="group"
            aria-labelledby="filters-radius-label"
            className="mt-2 inline-flex w-full rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            {RADIUS_OPTIONS.map((km) => {
              const active = radiusKm === km
              return (
                <button
                  key={km}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onRadiusChange(km)}
                  className={[
                    'flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors',
                    active
                      ? 'bg-white text-brand-800 shadow-sm'
                      : 'text-muted hover:text-ink',
                  ].join(' ')}
                >
                  {t('filters.radiusValue', { km })}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="zone-select"
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted"
          >
            {t('filters.city')}
          </label>
          <select
            id="zone-select"
            value={zoneId}
            onChange={(event) => onZoneChange(event.target.value as ZoneId)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-ink shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          >
            {ZONES.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {t(zone.labelKey)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={onSearchArea}
          disabled={loading}
          className={[
            'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70',
            areaMoved && !loading ? 'ring-2 ring-accent-500 ring-offset-2' : '',
          ].join(' ')}
        >
          {loading ? (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              aria-hidden="true"
            />
          ) : (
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
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          )}
          {loading ? t('filters.searching') : t('filters.searchArea')}
        </button>

        {areaMoved && !loading && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-snug text-amber-900">
            {t('filters.areaMoved')}
          </p>
        )}

        <button
          type="button"
          onClick={onLocate}
          disabled={locating}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-800 shadow-sm transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {locating ? (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700"
              aria-hidden="true"
            />
          ) : (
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
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              <circle cx="12" cy="12" r="7" />
            </svg>
          )}
          {locating ? t('geo.locating') : t('geo.locate')}
        </button>

        {geoMessageKey && (
          <p
            role="status"
            className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-snug text-amber-900"
          >
            {t(geoMessageKey)}
          </p>
        )}
      </div>
    </div>
  )
}
