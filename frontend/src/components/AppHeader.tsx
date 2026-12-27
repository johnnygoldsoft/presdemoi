import { useI18n } from '../i18n'
import { BrandMark } from './BrandMark'
import { LanguageSwitcher } from './LanguageSwitcher'

export function AppHeader() {
  const { t } = useI18n()

  return (
    <header className="motion-fade relative z-[1100] shrink-0 border-b border-line bg-paper-50">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper-50"
      >
        {t('header.skipToContent')}
      </a>
      <div className="flex h-[68px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          className="group flex items-center gap-3 rounded-md"
          aria-label={t('brand.name')}
        >
          <BrandMark className="h-10 w-10 shrink-0 transition-transform duration-300 ease-out group-hover:-rotate-2" />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[23px] font-semibold tracking-[-0.02em] text-ink">
              {t('brand.name')}
            </span>
            <span className="mt-1.5 hidden text-[10px] font-bold uppercase tracking-[0.16em] text-muted sm:block">
              {t('brand.tagline')}
            </span>
          </span>
        </a>

        <div className="flex items-center gap-3">
          <span
            className="hidden h-6 w-px bg-line sm:block"
            aria-hidden="true"
          />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  )
}
