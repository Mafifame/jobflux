import { describe, expect, test } from 'vitest'
import { isApplication, isStatus, STATUS_LABELS, STATUSES } from './model'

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
      'Offre',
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
    ['avec une date mal formée', { ...valid, appliedAt: '01/12/2026' }],
    ['avec un statut inconnu', { ...valid, status: 'archived' }],
  ])('refuse une valeur %s', (_, value) => {
    expect(isApplication(value)).toBe(false)
  })
})
