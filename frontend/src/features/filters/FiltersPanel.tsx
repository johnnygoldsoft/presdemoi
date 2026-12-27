import {
  AlertTriangle,
  Check,
  ChevronDown,
  Info,
  LoaderCircle,
  LocateFixed,
  MapPin,
  Search,
} from 'lucide-react'
import { CategoryIcon } from '../../components/CategoryIcon'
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
  const areaMovedActive = areaMoved && !loading

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-baseline gap-2">
          <span
            className="font-serif text-sm italic leading-none text-clay-600"
            aria-hidden="true"
          >
            01
          </span>
          <h2
            id="filters-categories-label"
            className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted"
          >
            {t('filters.categories')}
          </h2>
        </div>

        <div
          role="group"
          aria-labelledby="filters-categories-label"
          className="mt-2.5 grid grid-cols-2 gap-2"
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
                  'group flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-all duration-200 active:scale-[0.985]',
                  active
                    ? 'border-brand-700 bg-brand-50 text-ink'
                    : 'border-line bg-paper-50 text-muted hover:border-brand-300 hover:bg-brand-50/50 hover:text-ink',
                ].join(' ')}
                style={
                  active
                    ? { boxShadow: `inset 3px 0 0 ${category.color}` }
                    : undefined
                }
              >
                <span
                  className={[
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors duration-200',
                    active ? 'text-paper-50' : 'bg-paper-200',
                  ].join(' ')}
                  style={
                    active
                      ? { backgroundColor: category.color }
                      : { color: category.color }
                  }
                >
                  <CategoryIcon category={category.id} className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  {t(category.labelKey)}
                </span>
                {active && (
                  <Check
                    className="motion-pop h-3.5 w-3.5 shrink-0 text-brand-700"
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <span
            id="filters-radius-label"
            className="block text-[10px] font-bold uppercase tracking-[0.18em] text-muted"
          >
            {t('filters.radius')}
          </span>
          <div
            role="group"
            aria-labelledby="filters-radius-label"
            className="mt-2 grid h-11 grid-cols-3 rounded-lg border border-line bg-paper-100 p-0.5"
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
                    'cursor-pointer rounded-[5px] px-1 text-[11px] font-semibold transition-all duration-200 active:scale-[0.97]',
                    active
                      ? 'bg-brand-700 text-paper-50 shadow-[0_1px_2px_rgb(22_37_29/0.18)]'
                      : 'text-muted hover:bg-paper-50 hover:text-ink',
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
            className="block text-[10px] font-bold uppercase tracking-[0.18em] text-muted"
          >
            {t('filters.city')}
          </label>
          <div className="relative mt-2">
            <MapPin
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-700"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <select
              id="zone-select"
              value={zoneId}
              onChange={(event) => onZoneChange(event.target.value as ZoneId)}
              className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-line bg-paper-50 pl-9 pr-8 text-sm font-semibold text-ink transition-colors duration-200 hover:border-brand-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            >
              {ZONES.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {t(zone.labelKey)}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onSearchArea}
          disabled={loading}
          className={[
            'inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-paper-50 transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60',
            areaMovedActive
              ? 'bg-clay-600 hover:bg-clay-700'
              : 'bg-brand-700 hover:bg-brand-800',
          ].join(' ')}
        >
          {loading ? (
            <LoaderCircle
              className="h-4 w-4 animate-spin"
              strokeWidth={1.9}
              aria-hidden="true"
            />
          ) : (
            <Search
              className="h-4 w-4"
              strokeWidth={1.9}
              aria-hidden="true"
            />
          )}
          {loading ? t('filters.searching') : t('filters.searchArea')}
        </button>

        {areaMovedActive && (
          <p className="motion-rise flex items-start gap-2 border-l-2 border-clay-500 bg-clay-50 px-3 py-2 text-[11px] leading-relaxed text-clay-700">
            <Info
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {t('filters.areaMoved')}
          </p>
        )}

        <button
          type="button"
          onClick={onLocate}
          disabled={locating}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-paper-50 px-4 text-sm font-semibold text-ink transition-all duration-200 hover:border-brand-400 hover:bg-brand-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {locating ? (
            <LoaderCircle
              className="h-4 w-4 animate-spin text-brand-700"
              strokeWidth={1.9}
              aria-hidden="true"
            />
          ) : (
            <LocateFixed
              className="h-4 w-4 text-brand-700"
              strokeWidth={1.9}
              aria-hidden="true"
            />
          )}
          {locating ? t('geo.locating') : t('geo.locate')}
        </button>

        {geoMessageKey && (
          <p
            role="status"
            className="motion-fade flex items-start gap-2 border-l-2 border-clay-500 bg-clay-50 px-3 py-2 text-[11px] leading-relaxed text-clay-700"
          >
            <AlertTriangle
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {t(geoMessageKey)}
          </p>
        )}
      </div>
    </div>
  )
}
