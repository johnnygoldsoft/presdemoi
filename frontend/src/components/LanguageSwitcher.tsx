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
      className="inline-flex items-center rounded-lg border border-line bg-paper-100 p-0.5"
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
              'inline-flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-[5px] px-3 text-xs font-bold transition-all duration-200 active:scale-[0.97]',
              isActive
                ? 'bg-ink text-paper-50'
                : 'text-muted hover:bg-paper-50 hover:text-ink',
            ].join(' ')}
          >
            <span className="sm:hidden">{option.short}</span>
            <span className="hidden tracking-[0.02em] sm:inline">
              {t(option.labelKey)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
