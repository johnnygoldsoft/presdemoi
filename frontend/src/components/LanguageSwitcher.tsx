import { useI18n, type Language, type MessageKey } from '../i18n'

const OPTIONS: ReadonlyArray<{
  code: Language
  short: string
  labelKey: MessageKey
}> = [
  { code: 'fr', short: 'FR', labelKey: 'header.langFr' },
  { code: 'en', short: 'EN', labelKey: 'header.langEn' },
]

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t('header.language')}
      className="inline-flex items-center rounded-full border border-brand-200 bg-white p-1 shadow-sm"
    >
      {OPTIONS.map((option) => {
        const isActive = language === option.code
        return (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            title={t(option.labelKey)}
            aria-label={t(option.labelKey)}
            aria-pressed={isActive}
            onClick={() => setLanguage(option.code)}
            className={[
              'cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold transition-colors',
              isActive
                ? 'bg-brand-700 text-white shadow-sm'
                : 'text-muted hover:bg-brand-50 hover:text-ink',
            ].join(' ')}
          >
            <span className="sm:hidden">{option.short}</span>
            <span className="hidden sm:inline">{t(option.labelKey)}</span>
          </button>
        )
      })}
    </div>
  )
}
