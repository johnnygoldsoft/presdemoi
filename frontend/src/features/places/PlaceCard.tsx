import { ChevronRight } from 'lucide-react'
import { CategoryIcon } from '../../components/CategoryIcon'
import { useI18n } from '../../i18n'
import { getCategory } from '../../lib/categories'
import { formatDistance } from '../../lib/format'
import type { PlaceWithDistance } from '../../types/place'

interface PlaceCardProps {
  place: PlaceWithDistance
  selected: boolean
  index?: number
  onSelect: (id: string) => void
  onHover?: (id: string | null) => void
}

export function PlaceCard({
  place,
  selected,
  index = 0,
  onSelect,
  onHover,
}: PlaceCardProps) {
  const { t, language } = useI18n()
  const category = getCategory(place.category)
  const name = place.name || t('place.unnamed')

  return (
    <li
      className="motion-rise"
      style={{ animationDelay: `${Math.min(index, 8) * 32}ms` }}
    >
      <button
        type="button"
        onClick={() => onSelect(place.id)}
        onMouseEnter={() => onHover?.(place.id)}
        onMouseLeave={() => onHover?.(null)}
        onFocus={() => onHover?.(place.id)}
        onBlur={() => onHover?.(null)}
        aria-current={selected ? 'true' : undefined}
        className={[
          'group relative flex w-full cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors duration-200',
          selected ? 'bg-brand-50' : 'bg-paper-50 hover:bg-brand-50/55',
        ].join(' ')}
      >
        {selected && (
          <span
            className="absolute inset-y-0 left-0 w-[3px]"
            style={{ backgroundColor: category.color }}
            aria-hidden="true"
          />
        )}

        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-paper-50 transition-transform duration-200 group-hover:scale-[1.05]"
          style={{ backgroundColor: category.color }}
          aria-hidden="true"
        >
          <CategoryIcon category={place.category} className="h-[18px] w-[18px]" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold leading-snug text-ink">
            {name}
          </span>
          <span className="mt-1 flex min-w-0 items-center gap-1.5 text-[11px] leading-snug">
            <span
              className="shrink-0 font-bold uppercase tracking-[0.1em]"
              style={{ color: category.color }}
            >
              {t(category.labelKey)}
            </span>
            {place.address && (
              <>
                <span className="text-muted/50" aria-hidden="true">
                  ·
                </span>
                <span className="truncate text-muted">{place.address}</span>
              </>
            )}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1.5">
          <span className="font-mono text-[11px] font-medium tabular-nums text-ink/80">
            {formatDistance(place.distanceKm, language)}
          </span>
          <ChevronRight
            className="h-4 w-4 text-muted/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand-700"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </span>
      </button>
    </li>
  )
}
