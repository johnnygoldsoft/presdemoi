import { useI18n } from '../../i18n'
import { getCategory } from '../../lib/categories'
import { formatDistance } from '../../lib/format'
import type { PlaceWithDistance } from '../../types/place'

interface PlaceCardProps {
  place: PlaceWithDistance
  selected: boolean
  onSelect: (id: string) => void
  onHover?: (id: string | null) => void
}

export function PlaceCard({
  place,
  selected,
  onSelect,
  onHover,
}: PlaceCardProps) {
  const { t, language } = useI18n()
  const category = getCategory(place.category)
  const name = place.name || t('place.unnamed')

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(place.id)}
        onMouseEnter={() => onHover?.(place.id)}
        onMouseLeave={() => onHover?.(null)}
        onFocus={() => onHover?.(place.id)}
        onBlur={() => onHover?.(null)}
        aria-current={selected ? 'true' : undefined}
        className={[
          'flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors',
          selected
            ? 'border-brand-500 bg-brand-50/70'
            : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-brand-50/40',
        ].join(' ')}
      >
        <span
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white shadow-sm"
          style={{ backgroundColor: category.color }}
          aria-hidden="true"
        >
          <svg
            className="h-4.5 w-4.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.75" />
          </svg>
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">
            {name}
          </span>
          <span
            className="mt-0.5 block text-xs font-semibold"
            style={{ color: category.color }}
          >
            {t(category.labelKey)}
          </span>
          {place.address && (
            <span className="mt-1 block truncate text-xs text-muted">
              {place.address}
            </span>
          )}
        </span>

        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
          {formatDistance(place.distanceKm, language)}
        </span>
      </button>
    </li>
  )
}
