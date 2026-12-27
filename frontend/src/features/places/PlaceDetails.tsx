import type { ReactNode } from 'react'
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

function ExternalIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  )
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[96px_1fr] gap-2 border-b border-slate-100 py-2.5 last:border-b-0">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-sm text-ink">{children}</dd>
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
    <article aria-label={t('place.detailsTitle')}>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-brand-700 transition-colors hover:text-brand-900"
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
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        {t('place.back')}
      </button>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            {t('place.detailsTitle')}
          </p>
          <h2 className="mt-1 text-lg font-bold leading-snug text-ink">
            {place.name || t('place.unnamed')}
          </h2>
          <span
            className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
            style={{ backgroundColor: category.color }}
          >
            {t(category.labelKey)}
          </span>
        </div>
        <div className="shrink-0 rounded-xl bg-brand-50 px-3 py-2 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-700">
            {t('place.distance')}
          </p>
          <p className="text-base font-bold text-brand-900">
            {formatDistance(place.distanceKm, language)}
          </p>
        </div>
      </div>

      {hasDetails ? (
        <dl className="mt-5 rounded-2xl border border-slate-200 bg-white px-3 py-1">
          {place.address && (
            <DetailRow label={t('place.address')}>{place.address}</DetailRow>
          )}
          {place.phone && (
            <DetailRow label={t('place.phone')}>
              <a
                href={`tel:${phoneHref}`}
                className="font-medium text-brand-700 hover:underline"
              >
                {place.phone}
              </a>
            </DetailRow>
          )}
          {place.hours && (
            <DetailRow label={t('place.hours')}>{place.hours}</DetailRow>
          )}
          {websiteUrl && (
            <DetailRow label={t('place.website')}>
              <a
                href={websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-700 underline decoration-dotted underline-offset-2 hover:text-brand-900"
              >
                {websiteUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
              </a>
            </DetailRow>
          )}
        </dl>
      ) : (
        <p className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm text-muted">
          {t('place.noDetails')}
        </p>
      )}

      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <p className="text-xs font-semibold text-muted">
          {t('place.coordinates')}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <code className="rounded-lg bg-white px-2.5 py-1.5 font-mono text-xs text-ink shadow-sm">
            {formatCoordinates(place.latitude, place.longitude)}
          </code>
          <button
            type="button"
            onClick={() => onCopyCoordinates(place)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-sm transition-colors hover:bg-brand-50"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
            </svg>
            {t('place.copy')}
          </button>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          {t('place.itinerary')}
        </h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
          >
            {t('place.googleMaps')}
            <ExternalIcon />
          </a>
          <a
            href={osmUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3 py-2.5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50"
          >
            {t('place.osm')}
            <ExternalIcon />
          </a>
        </div>
      </div>

      <p className="mt-4 text-center">
        <a
          href={`https://www.openstreetmap.org/${place.id}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-brand-700 underline decoration-dotted underline-offset-2 hover:text-brand-900"
        >
          {t('place.viewOnOsm')}
        </a>
      </p>
    </article>
  )
}
