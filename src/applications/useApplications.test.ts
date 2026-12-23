import { act, renderHook } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import type { Application } from './model'
import { loadApplications, saveApplications, STORAGE_KEY } from './storage'
import { useApplications } from './useApplications'

const existing: Application = {
  id: 'a1',
  company: 'Acme',
  position: 'Développeuse front',
  appliedAt: '2026-12-01',
  status: 'applied',
}

describe('useApplications', () => {
  test('charge les candidatures enregistrées au démarrage', () => {
    saveApplications([existing])
    const { result } = renderHook(() => useApplications())
    expect(result.current.applications).toEqual([existing])
  })

  test('ne réécrit pas le stockage au démarrage', () => {
    const stored = JSON.stringify([existing, { id: 'format-inconnu' }])
    localStorage.setItem(STORAGE_KEY, stored)

    const { result } = renderHook(() => useApplications())

    expect(result.current.applications).toEqual([existing])
    expect(localStorage.getItem(STORAGE_KEY)).toBe(stored)
  })

  test('démarre avec une liste vide si le stockage est corrompu', () => {
    localStorage.setItem(STORAGE_KEY, '{pas du json')
    const { result } = renderHook(() => useApplications())
    expect(result.current.applications).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{pas du json')
  })

  test('ajoute une candidature au statut « Envoyée » et la persiste', () => {
    const { result } = renderHook(() => useApplications())

    act(() => {
      result.current.addApplication({
        company: 'Globex',
        position: 'Développeur React',
        appliedAt: '2026-12-20',
      })
    })

    const [added] = result.current.applications
    expect(added).toMatchObject({
      company: 'Globex',
      position: 'Développeur React',
      appliedAt: '2026-12-20',
      status: 'applied',
    })
    expect(loadApplications()).toEqual([added])
  })

  test('attribue un id unique à chaque candidature', () => {
    const { result } = renderHook(() => useApplications())
    const input = { company: 'A', position: 'B', appliedAt: '2026-12-20' }

    act(() => {
      result.current.addApplication(input)
      result.current.addApplication(input)
    })

    const [first, second] = result.current.applications
    expect(first.id).not.toBe(second.id)
  })

  test('change le statut d’une candidature et le persiste', () => {
    saveApplications([existing, { ...existing, id: 'a2' }])
    const { result } = renderHook(() => useApplications())

    act(() => {
      result.current.updateStatus('a1', 'offer')
    })

    expect(result.current.applications.map((a) => a.status)).toEqual([
      'offer',
      'applied',
    ])
    expect(loadApplications()[0].status).toBe('offer')
  })

  test('ignore un changement de statut sur un id inconnu', () => {
    saveApplications([existing])
    const { result } = renderHook(() => useApplications())

    act(() => {
      result.current.updateStatus('inconnu', 'offer')
    })

    expect(result.current.applications).toEqual([existing])
  })

  test('génère un id même sans crypto.randomUUID (contexte non sécurisé)', () => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(undefined as never)
    const { result } = renderHook(() => useApplications())

    act(() => {
      result.current.addApplication({
        company: 'A',
        position: 'B',
        appliedAt: '2026-12-20',
      })
    })

    expect(result.current.applications[0].id).toMatch(/\w+-\w+/)
  })
})
