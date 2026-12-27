import { useI18n } from '../i18n'
import { BrandMark } from './BrandMark'
import { LanguageSwitcher } from './LanguageSwitcher'

export function AppHeader() {
  const { t } = useI18n()

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100/80 bg-surface/85 backdrop-blur">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t('header.skipToContent')}
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a
          href="#"
          className="flex items-center gap-3 rounded-xl"
          aria-label={t('brand.name')}
        >
          <BrandMark />
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight text-ink">
              {t('brand.name')}
            </span>
            <span className="hidden text-xs text-muted sm:block">
              {t('brand.tagline')}
            </span>
          </span>
        </a>
        <LanguageSwitcher />
      </div>
    </header>
  )
}
