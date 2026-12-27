import type { MessageKey, Messages } from './messages/fr'

export type TranslationParams = Record<string, string | number>

export function translate(
  messages: Messages,
  key: MessageKey,
  params?: TranslationParams,
): string {
  const template = messages[key] ?? key
  if (!params) return template

  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}
