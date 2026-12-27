import { useI18n } from '../../i18n'
import { CATEGORIES, getCategory, type CategoryId } from '../../lib/categories'
import { DEFAULT_ZONE_ID, ZONES } from '../../lib/zones'

interface MapPin {
  id: string
  category: CategoryId
  left: number
  top: number
}

const MAP_PINS: readonly MapPin[] = [
  { id: 'p1', category: 'health', left: 28, top: 32 },
  { id: 'p2', category: 'banks', left: 63, top: 24 },
  { id: 'p3', category: 'fuel', left: 78, top: 58 },
  { id: 'p4', category: 'food', left: 45, top: 68 },
  { id: 'p5', category: 'health', left: 57, top: 46 },
  { id: 'p6', category: 'food', left: 19, top: 67 },
  { id: 'p7', category: 'banks', left: 35, top: 49 },
]

function Pin({ color, className }: { color: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 34 42"
      className={className ?? 'h-8 w-auto'}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M17 0C7.6 0 0 7.6 0 17c0 12.7 17 25 17 25s17-12.3 17-25C34 7.6 26.4 0 17 0Z"
        fill={color}
      />
      <circle cx="17" cy="17" r="6.5" fill="#ffffff" />
    </svg>
  )
}

function MapPreview() {
  const { t } = useI18n()

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-xl shadow-brand-900/10">
        <div
          className="relative h-72 w-full overflow-hidden sm:h-96"
          role="img"
          aria-label={t('home.previewLabel')}
        >
          <svg
            viewBox="0 0 400 300"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <rect width="400" height="300" fill="#e8f0e6" />
            <ellipse cx="72" cy="66" rx="46" ry="26" fill="#d3e7cd" />
            <ellipse cx="318" cy="96" rx="38" ry="22" fill="#d3e7cd" />
            <ellipse cx="132" cy="238" rx="40" ry="20" fill="#d3e7cd" />
            <path
              d="M400 196C344 204 318 236 294 262C280 278 266 290 252 300H400Z"
              fill="#bfdcf0"
            />
            <g
              fill="none"
              stroke="#ffffff"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            >
              <path d="M-10 210C80 182 160 150 230 110C300 70 350 50 410 40" strokeWidth="8" />
              <path d="M120 -10C130 60 150 140 190 210C220 260 240 290 250 310" strokeWidth="8" />
              <path d="M-10 100L410 140" strokeWidth="5" />
              <path d="M40 -10L90 310" strokeWidth="5" />
              <path d="M300 -10C280 80 300 160 340 220" strokeWidth="5" />
              <path d="M-10 260L260 300" strokeWidth="4" />
              <path d="M-10 48L410 68" strokeWidth="3" />
              <path d="M210 -10L250 310" strokeWidth="3" />
              <path d="M-10 168L410 178" strokeWidth="3" />
            </g>
            <path
              d="M-10 210C80 182 160 150 230 110C300 70 350 50 410 40"
              fill="none"
              stroke="#f6e7b4"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="8 10"
              strokeLinecap="round"
            />
          </svg>

          {MAP_PINS.map((pin) => (
            <span
              key={pin.id}
              className="absolute -translate-x-1/2 -translate-y-full drop-shadow-md"
              style={{ left: `${pin.left}%`, top: `${pin.top}%` }}
            >
              <Pin color={getCategory(pin.category).color} />
            </span>
          ))}

          <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
            </span>
            {t('home.previewSoon')}
          </div>

          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div className="rounded-xl bg-white/95 px-3 py-2 shadow-sm backdrop-blur">
              <p className="text-sm font-semibold text-ink">{t('zones.lome')}</p>
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-muted underline decoration-dotted underline-offset-2 hover:text-brand-700"
              >
                {t('home.attributionNote')}
              </a>
            </div>
            <div className="hidden items-center gap-1.5 rounded-full bg-white/95 px-1.5 py-1 shadow-sm backdrop-blur sm:flex">
              {CATEGORIES.map((category) => (
                <span
                  key={category.id}
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: category.color }}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted">
        {t('home.previewCaption')}
      </p>
    </div>
  )
}

function Hero() {
  const { t } = useI18n()

  const stats = [
    {
      value: t('home.statsZonesValue'),
      label: t('home.statsZonesLabel'),
    },
    {
      value: t('home.statsCategoriesValue'),
      label: t('home.statsCategoriesLabel'),
    },
    {
      value: t('home.statsOpenValue'),
      label: t('home.statsOpenLabel'),
    },
  ]

  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -left-32 -top-24 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-accent-400/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-800 shadow-sm">
            <span className="flex overflow-hidden rounded-sm" aria-hidden="true">
              <span className="h-3 w-1.5 bg-brand-700" />
              <span className="h-3 w-1.5 bg-accent-500" />
              <span className="h-3 w-1.5 bg-[#d21034]" />
            </span>
            {t('home.badge')}
          </p>

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {t('home.titleLine1')}{' '}
            <span className="relative inline-block text-brand-700">
              {t('home.titleAccent')}
              <svg
                className="absolute -bottom-2 left-0 h-3 w-full text-accent-500"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M2 9C40 3 80 2 118 5c28 2 54 2 80-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {t('home.subtitle')}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#categories"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
            >
              {t('home.ctaCategories')}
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
                <path d="M12 5v14M5 12l7 7 7-7" />
              </svg>
            </a>
            <a
              href="#zones"
              className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-5 py-3 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-brand-50"
            >
              {t('home.ctaZones')}
            </a>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col-reverse rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3"
              >
                <dt className="mt-0.5 text-xs leading-snug text-muted">
                  {stat.label}
                </dt>
                <dd className="text-2xl font-bold text-brand-700">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <MapPreview />
      </div>
    </section>
  )
}

function CategoriesSection() {
  const { t } = useI18n()

  return (
    <section
      id="categories"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
        {t('categories.eyebrow')}
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {t('categories.title')}
      </h2>
      <p className="mt-3 max-w-2xl text-muted">{t('categories.subtitle')}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((category) => (
          <article
            key={category.id}
            className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: category.color }}
              aria-hidden="true"
            >
              <svg
                className="h-5 w-5"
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
            </span>
            <h3 className="mt-4 text-base font-semibold text-ink">
              {t(category.labelKey)}
            </h3>
            <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">
              {t(category.descriptionKey)}
            </p>
            <div
              className="mt-4 flex flex-wrap gap-1.5"
              aria-label={t('categories.tagsLabel')}
            >
              {category.osmFilters.map((tag) => (
                <code
                  key={tag}
                  className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600"
                >
                  {tag}
                </code>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function ZonesSection() {
  const { t } = useI18n()

  return (
    <section
      id="zones"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
        {t('zones.eyebrow')}
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {t('zones.title')}
      </h2>
      <p className="mt-3 max-w-2xl text-muted">{t('zones.subtitle')}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {ZONES.map((zone) => {
          const isDefault = zone.id === DEFAULT_ZONE_ID
          return (
            <article
              key={zone.id}
              className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <div
                className="absolute inset-x-0 top-0 h-1.5"
                style={{
                  backgroundColor: isDefault ? '#006a4e' : '#cbd5e1',
                }}
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-ink">
                  {t(zone.labelKey)}
                </h3>
                {isDefault && (
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800">
                    {t('zones.defaultBadge')}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {t(zone.descriptionKey)}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted">
                  {t('zones.coordinates')}
                </span>
                <code className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700">
                  {zone.latitude.toFixed(4)}, {zone.longitude.toFixed(4)}
                </code>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export function HomePage() {
  return (
    <main id="contenu">
      <Hero />
      <CategoriesSection />
      <ZonesSection />
    </main>
  )
}
