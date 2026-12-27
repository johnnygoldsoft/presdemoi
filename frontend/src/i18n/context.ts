import { createContext } from 'react'
import type { MessageKey } from './messages/fr'
import type { TranslationParams } from './translate'

export const LANGUAGES = ['fr', 'en'] as const
export type Language = (typeof LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'fr'
export const LANGUAGE_STORAGE_KEY = 'presdemoi.lang'

export interface I18nContextValue {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: MessageKey, params?: TranslationParams) => string
}

export const I18nContext = createContext<I18nContextValue | null>(null)
