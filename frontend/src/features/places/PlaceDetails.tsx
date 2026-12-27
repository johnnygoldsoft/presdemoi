import type { ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  Navigation,
  Phone,
  type LucideIcon,
} from 'lucide-react'
import { CategoryIcon } from '../../components/CategoryIcon'
import { useI18n } from '../../i18n'
import { getCategory } from '../../lib/categories'
import { formatCoordinates, formatDistance } from '../../lib/format'
import type { LatLon } from '../../lib/geo'
import type { Place, PlaceWithDistance } from '../../types/place'

interface PlaceDetailsProps {
  place: PlaceWithDistance
  userPosition: LatLon | null
  onBack: () => void
  onCopyCoordinates: (place: Place) => void
}

function safeWebUrl(raw: string | undefined): string | null {
  if (!raw) return null
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const parsed = new URL(candidate)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? parsed.toString()
      : null
  } catch {
    return null
  }
}

function buildDirectionsLinks(place: Place, userPosition: LatLon | null) {
  const destination = `${place.latitude},${place.longitude}`
  const origin = userPosition
    ? `${userPosition.latitude},${userPosition.longitude}`
    : null

  const google = new URL('https://www.google.com/maps/dir/')
  google.searchParams.set('api', '1')
  google.searchParams.set('destination', destination)
  if (origin) google.searchParams.set('origin', origin)

  const osm = origin
    ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(`${origin};${destination}`)}`
    : `https://www.openstreetmap.org/directions?to=${encodeURIComponent(destination)}`

  return { googleMapsUrl: google.toString(), osmUrl: osm }
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="grid grid-cols-[20px_84px_minmax(0,1fr)] gap-x-2.5 gap-y-1 border-b border-line py-3 last:border-b-0">
      <Icon
        className="mt-0.5 h-4 w-4 text-clay-600"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <dt className="pt-px text-[10px] font-bold uppercase leading-relaxed tracking-[0.12em] text-muted">
        {label}
      </dt>
      <dd className="min-w-0 break-words text-sm leading-relaxed text-ink">
        {children}
      </dd>
    </div>
  )
}

export function PlaceDetails({
  place,
  userPosition,
  onBack,
  onCopyCoordinates,
}: PlaceDetailsProps) {
  const { t, language } = useI18n()
  const category = getCategory(place.category)
  const websiteUrl = safeWebUrl(place.website)
  const phoneHref = place.phone?.replace(/[^\d+]/g, '')
  const { googleMapsUrl, osmUrl } = buildDirectionsLinks(place, userPosition)
  const hasDetails = Boolean(
    place.address || place.phone || place.hours || websiteUrl,
  )

  return (
    <article aria-label={t('place.detailsTitle')} className="motion-rise">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex cursor-pointer items-center gap-1.5 rounded-md text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700 transition-colors duration-200 hover:text-ink"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          {t('place.back')}
        </button>
        <p className="shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
          {t('place.detailsTitle')}
        </p>
      </div>

      <div className="mt-5">
        <div className="flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md text-paper-50"
            style={{ backgroundColor: category.color }}
            aria-hidden="true"
          >
            <CategoryIcon category={place.category} className="h-4 w-4" />
          </span>
          <span
            className="text-[11px] font-bold uppercase tracking-[0.16em]"
            style={{ color: category.color }}
          >
            {t(category.labelKey)}
          </span>
        </div>

        <h2 className="mt-3 font-serif text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
          {place.name || t('place.unnamed')}
        </h2>

        <p className="mt-3 flex items-baseline gap-2.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
            {t('place.distance')}
          </span>
          <span className="font-serif text-2xl font-semibold leading-none text-ink">
            {formatDistance(place.distanceKm, language)}
          </span>
        </p>
      </div>

      {hasDetails ? (
        <dl className="mt-6 border-t border-line">
          {place.address && (
            <DetailRow icon={MapPin} label={t('place.address')}>
              {place.address}
            </DetailRow>
          )}
          {place.phone && (
            <DetailRow icon={Phone} label={t('place.phone')}>
              <a
                href={`tel:${phoneHref}`}
                className="font-semibold text-brand-700 underline decoration-brand-200 underline-offset-4 transition-colors hover:text-brand-900 hover:decoration-brand-700"
              >
                {place.phone}
              </a>
            </DetailRow>
          )}
          {place.hours && (
            <DetailRow icon={Clock} label={t('place.hours')}>
              {place.hours}
            </DetailRow>
          )}
          {websiteUrl && (
            <DetailRow icon={Globe} label={t('place.website')}>
              <a
                href={websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="break-all font-semibold text-brand-700 underline decoration-brand-200 underline-offset-4 transition-colors hover:text-brand-900 hover:decoration-brand-700"
              >
                {websiteUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
              </a>
            </DetailRow>
          )}
        </dl>
      ) : (
        <p className="motion-fade mt-6 flex items-start gap-2.5 border-l-2 border-line bg-paper-100 px-3.5 py-3 text-sm leading-relaxed text-muted">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-clay-600"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {t('place.noDetails')}
        </p>
      )}

      <div className="mt-5 rounded-lg bg-ink px-4 py-4 text-paper-50">
        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-paper-50/65">
          <MapPin
            className="h-3.5 w-3.5"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          {t('place.coordinates')}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <code className="font-mono text-sm tracking-wide text-paper-50">
            {formatCoordinates(place.latitude, place.longitude)}
          </code>
          <button
            type="button"
            onClick={() => onCopyCoordinates(place)}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-paper-50/20 bg-paper-50/10 px-3 text-xs font-semibold text-paper-50 transition-all duration-200 hover:bg-paper-50 hover:text-ink active:scale-[0.98]"
          >
            <Copy
              className="h-3.5 w-3.5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {t('place.copy')}
          </button>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
          <Navigation
            className="h-3.5 w-3.5 text-clay-600"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          {t('place.itinerary')}
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-700 px-3 text-sm font-semibold text-paper-50 transition-all duration-200 hover:bg-brand-800 active:scale-[0.98]"
          >
            {t('place.googleMaps')}
            <ExternalLink
              className="h-3.5 w-3.5"
              strokeWidth={1.9}
              aria-hidden="true"
            />
          </a>
          <a
            href={osmUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-paper-50 px-3 text-sm font-semibold text-ink transition-all duration-200 hover:border-brand-400 hover:bg-brand-50 active:scale-[0.98]"
          >
            {t('place.osm')}
            <ExternalLink
              className="h-3.5 w-3.5"
              strokeWidth={1.9}
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      <p className="mt-5 border-t border-line pt-4 text-center">
        <a
          href={`https://www.openstreetmap.org/${place.id}`}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
        >
          {t('place.viewOnOsm')}
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </a>
      </p>
    </article>
  )
}
