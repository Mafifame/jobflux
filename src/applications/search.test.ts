import { describe, expect, test } from 'vitest'
import type { Application } from './model'
import { matchesQuery, normalizeText } from './search'

const application: Application = {
  id: '1',
  company: 'Kovalt Énergie',
  position: 'Développement front-end',
  appliedAt: '2026-12-01',
  status: 'applied',
}

describe('normalizeText', () => {
  test('supprime accents, majuscules et espaces superflus', () => {
    expect(normalizeText('  Énergie ÇA  ')).toBe('energie ca')
  })

  test('fusionne les espaces internes et décompose œ et æ', () => {
    expect(normalizeText('Data   analyst')).toBe('data analyst')
    expect(normalizeText('Œuvre Cæsar')).toBe('oeuvre caesar')
  })
})

describe('matchesQuery', () => {
  test.each([
    '',
    '   ',
    'kovalt',
    'ENERGIE',
    'énergie',
    'developpement',
    'front',
  ])('trouve %j', (query) => {
    expect(matchesQuery(application, query)).toBe(true)
  })

  test('ne trouve pas un texte absent', () => {
    expect(matchesQuery(application, 'pixelune')).toBe(false)
  })
})
