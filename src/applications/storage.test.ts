import { describe, expect, test, vi } from 'vitest'
import type { Application } from './model'
import {
  hasStoredApplications,
  loadApplications,
  saveApplications,
  STORAGE_KEY,
} from './storage'

const applications: Application[] = [
  {
    id: 'a1',
    company: 'Acme',
    position: 'Développeuse front',
    appliedAt: '2026-12-01',
    status: 'applied',
  },
  {
    id: 'a2',
    company: 'Globex',
    position: 'Développeur React',
    appliedAt: '2026-11-15',
    status: 'interview',
  },
]

describe('loadApplications', () => {
  test('renvoie une liste vide si rien n’est enregistré', () => {
    expect(loadApplications()).toEqual([])
  })

  test('renvoie une liste vide si le JSON est invalide', () => {
    localStorage.setItem(STORAGE_KEY, '{pas du json')
    expect(loadApplications()).toEqual([])
  })

  test('renvoie une liste vide si la valeur n’est pas un tableau', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: 'a1' }))
    expect(loadApplications()).toEqual([])
  })

  test('ignore les entrées mal formées', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        applications[0],
        { ...applications[1], status: 'archived' },
        { id: 'a3' },
        null,
      ]),
    )
    expect(loadApplications()).toEqual([applications[0]])
  })

  test('renvoie une liste vide si le stockage est inaccessible', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    expect(loadApplications()).toEqual([])
  })
})

describe('saveApplications', () => {
  test('restitue exactement les données enregistrées', () => {
    saveApplications(applications)
    expect(loadApplications()).toEqual(applications)
  })

  test('n’échoue pas si le stockage est plein', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => saveApplications(applications)).not.toThrow()
    expect(consoleError).toHaveBeenCalledOnce()
  })
})

describe('hasStoredApplications', () => {
  test('distingue une première visite d’une liste vide enregistrée', () => {
    expect(hasStoredApplications()).toBe(false)
    saveApplications([])
    expect(hasStoredApplications()).toBe(true)
  })
})
