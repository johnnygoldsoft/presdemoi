import { describe, expect, it } from 'vitest'
import { en } from './messages/en'
import { fr } from './messages/fr'
import { translate } from './translate'

describe('i18n — dictionnaires', () => {
  it('les dictionnaires FR et EN ont exactement les mêmes clés', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort())
  })

  it('aucune traduction n’est vide', () => {
    for (const [key, value] of [...Object.entries(fr), ...Object.entries(en)]) {
      expect(value.trim(), `clé vide : ${key}`).not.toBe('')
    }
  })

  it('interpole les paramètres', () => {
    expect(
      translate({ ...fr, 'brand.name': 'Bonjour {name}' }, 'brand.name', {
        name: 'Presdemoi',
      }),
    ).toBe('Bonjour Presdemoi')
  })

  it('laisse les paramètres manquants intacts', () => {
    expect(translate(fr, 'brand.name', { inconnu: 'x' })).toBe('Presdemoi')
  })
})
