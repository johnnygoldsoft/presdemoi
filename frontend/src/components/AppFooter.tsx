import { useI18n } from '../i18n'

export function AppFooter() {
  const { t } = useI18n()

  return (
    <footer className="mt-16 border-t border-brand-100 bg-white/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-ink">{t('footer.rights')}</p>
          <p className="mt-1">{t('footer.sources')}</p>
        </div>
        <p className="w-fit rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
          {t('footer.phase')}
        </p>
      </div>
    </footer>
  )
}
