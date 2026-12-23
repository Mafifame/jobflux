import { describe, expect, test } from 'vitest'
import { containsDemoData, createDemoApplications } from './demo'
import { isApplication, STATUSES } from './model'

const today = new Date(2026, 11, 23)

describe('createDemoApplications', () => {
  const demo = createDemoApplications(today)

  test('produit une dizaine de candidatures valides couvrant tous les statuts', () => {
    expect(demo.length).toBeGreaterThanOrEqual(10)
    expect(demo.every(isApplication)).toBe(true)
    expect(new Set(demo.map((a) => a.status))).toEqual(new Set(STATUSES))
  })

  test('a des identifiants uniques préfixés « demo- »', () => {
    const ids = demo.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every((id) => id.startsWith('demo-'))).toBe(true)
  })

  test('étale les dates sur plusieurs semaines avant le jour donné', () => {
    const dates = demo.map((a) => a.appliedAt).sort()
    expect(dates.at(-1)! <= '2026-12-23').toBe(true)
    expect(dates[0] < '2026-11-25').toBe(true)
  })

  test('suit le jour de la visite', () => {
    const later = createDemoApplications(new Date(2027, 5, 1))
    expect(
      later
        .map((a) => a.appliedAt)
        .sort()
        .at(-1)! > '2027-05-01',
    ).toBe(true)
  })
})

describe('containsDemoData', () => {
  test('détecte la présence de données de démo', () => {
    expect(containsDemoData(createDemoApplications(today))).toBe(true)
    expect(
      containsDemoData([
        {
          id: 'a1',
          company: 'Acme',
          position: 'Poste',
          appliedAt: '2026-12-01',
          status: 'applied',
        },
      ]),
    ).toBe(false)
  })
})
