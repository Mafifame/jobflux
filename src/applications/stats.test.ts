import { expect, test } from 'vitest'
import type { Application, Status } from './model'
import { computeStats } from './stats'

const make = (status: Status, id: string): Application => ({
  id,
  company: 'Acme',
  position: 'Poste',
  appliedAt: '2026-12-01',
  status,
})

test('compte le total, les entretiens, les refus et les acceptées', () => {
  const applications = [
    make('applied', '1'),
    make('interview', '2'),
    make('interview', '3'),
    make('rejected', '4'),
    make('offer', '5'),
  ]
  expect(computeStats(applications)).toEqual({
    total: 5,
    interviews: 2,
    rejections: 1,
    accepted: 1,
  })
})

test('renvoie des zéros pour une liste vide', () => {
  expect(computeStats([])).toEqual({
    total: 0,
    interviews: 0,
    rejections: 0,
    accepted: 0,
  })
})
