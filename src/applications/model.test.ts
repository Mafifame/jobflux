import { describe, expect, test } from 'vitest'
import {
  isApplication,
  isHttpUrl,
  isIsoDate,
  isStatus,
  STATUS_LABELS,
  STATUSES,
} from './model'

const valid = {
  id: 'a1',
  company: 'Acme',
  position: 'Développeuse front',
  appliedAt: '2026-12-01',
  status: 'applied',
}

describe('statuts', () => {
  test('chaque statut a un libellé français', () => {
    expect(STATUSES.map((status) => STATUS_LABELS[status])).toEqual([
      'Envoyée',
      'Entretien',
      'Acceptée',
      'Refusée',
    ])
  })

  test('isStatus refuse une valeur inconnue', () => {
    expect(isStatus('offer')).toBe(true)
    expect(isStatus('archived')).toBe(false)
    expect(isStatus(undefined)).toBe(false)
  })
})

describe('isApplication', () => {
  test('accepte une candidature complète', () => {
    expect(isApplication(valid)).toBe(true)
  })

  test.each([
    ['null', null],
    ['une chaîne', 'Acme'],
    ['sans id', { ...valid, id: undefined }],
    ['avec un id vide', { ...valid, id: '' }],
    ['sans entreprise', { ...valid, company: undefined }],
    ['sans poste', { ...valid, position: 42 }],
    ['avec une entreprise vide', { ...valid, company: '   ' }],
    ['avec un poste vide', { ...valid, position: '' }],
    ['avec une date mal formée', { ...valid, appliedAt: '01/12/2026' }],
    ['avec une date impossible', { ...valid, appliedAt: '2026-13-45' }],
    ['avec un statut inconnu', { ...valid, status: 'archived' }],
    ['avec un lien javascript:', { ...valid, link: 'javascript:alert(1)' }],
    ['avec un lien relatif', { ...valid, link: '/offre' }],
  ])('refuse une valeur %s', (_, value) => {
    expect(isApplication(value)).toBe(false)
  })
})

describe('isIsoDate', () => {
  test('accepte une date réelle, y compris un 29 février bissextile', () => {
    expect(isIsoDate('2026-12-23')).toBe(true)
    expect(isIsoDate('2028-02-29')).toBe(true)
  })

  test.each(['2026-02-30', '2026-02-29', '2026-00-10', '2026-1-5', ''])(
    'refuse %j',
    (value) => {
      expect(isIsoDate(value)).toBe(false)
    },
  )
})

describe('isHttpUrl', () => {
  test('accepte http et https', () => {
    expect(isHttpUrl('https://exemple.test/offre?id=1')).toBe(true)
    expect(isHttpUrl('http://exemple.test')).toBe(true)
  })

  test.each([
    'javascript:alert(1)',
    'data:text/html,x',
    'exemple.test',
    '',
    42,
  ])('refuse %j', (value) => {
    expect(isHttpUrl(value)).toBe(false)
  })
})

test('accepte une candidature avec un lien https', () => {
  expect(
    isApplication({
      id: 'a1',
      company: 'Acme',
      position: 'Poste',
      appliedAt: '2026-12-01',
      status: 'applied',
      link: 'https://exemple.test/offre',
    }),
  ).toBe(true)
})
