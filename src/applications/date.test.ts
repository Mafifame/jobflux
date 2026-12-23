import { expect, test } from 'vitest'
import { formatFrenchDate, todayIsoDate } from './date'

test('formate la date locale en AAAA-MM-JJ', () => {
  expect(todayIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  expect(todayIsoDate(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31')
})

test('affiche une date au format français', () => {
  expect(formatFrenchDate('2026-12-03')).toBe('03/12/2026')
})
