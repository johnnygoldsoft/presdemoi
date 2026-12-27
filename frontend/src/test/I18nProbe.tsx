import { useI18n } from '../i18n'

export function I18nProbe() {
  const { language, setLanguage, t } = useI18n()

  return (
    <div>
      <span data-testid="probe-lang">{language}</span>
      <span data-testid="probe-label">{t('categories.health')}</span>
      <button type="button" onClick={() => setLanguage('en')}>
        Passer en anglais
      </button>
    </div>
  )
}
