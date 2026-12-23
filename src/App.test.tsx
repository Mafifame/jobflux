import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App'
import { loadApplications, saveApplications } from './applications/storage'

test("affiche le titre de l'application", () => {
  render(<App />)

  expect(
    screen.getByRole('heading', { level: 1, name: 'JobFlux' }),
  ).toBeInTheDocument()
})

test('enregistre une candidature ajoutée via le formulaire', () => {
  render(<App />)

  fireEvent.change(screen.getByLabelText('Entreprise'), {
    target: { value: 'Acme' },
  })
  fireEvent.change(screen.getByLabelText('Poste'), {
    target: { value: 'Développeuse front' },
  })
  fireEvent.change(screen.getByLabelText('Date de candidature'), {
    target: { value: '2026-12-01' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

  expect(loadApplications()).toMatchObject([
    {
      company: 'Acme',
      position: 'Développeuse front',
      appliedAt: '2026-12-01',
      status: 'applied',
    },
  ])
})

test('n’enregistre rien quand le formulaire est invalide', () => {
  render(<App />)

  fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

  expect(screen.getByRole('alert')).toBeInTheDocument()
  expect(loadApplications()).toEqual([])
})

test('affiche la candidature ajoutée dans la liste', () => {
  render(<App />)

  fireEvent.change(screen.getByLabelText('Entreprise'), {
    target: { value: 'Acme' },
  })
  fireEvent.change(screen.getByLabelText('Poste'), {
    target: { value: 'Développeuse front' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

  const table = screen.getByRole('table')
  expect(within(table).getByText('Acme')).toBeInTheDocument()
  expect(within(table).getByText('Développeuse front')).toBeInTheDocument()
})

test('conserve un changement de statut après rechargement', () => {
  saveApplications([
    {
      id: 'a1',
      company: 'Acme',
      position: 'Développeuse front',
      appliedAt: '2026-12-01',
      status: 'applied',
    },
  ])
  const { unmount } = render(<App />)
  const statusLabel =
    'Statut de la candidature « Développeuse front » chez Acme'

  fireEvent.change(screen.getByRole('combobox', { name: statusLabel }), {
    target: { value: 'interview' },
  })
  expect(
    screen.getByRole('combobox', { name: statusLabel }),
  ).toHaveDisplayValue('Entretien')

  // Simule un rechargement : nouveau montage à partir du localStorage.
  unmount()
  render(<App />)

  expect(
    screen.getByRole('combobox', { name: statusLabel }),
  ).toHaveDisplayValue('Entretien')
  expect(loadApplications()[0].status).toBe('interview')
})

test('place une nouvelle candidature en tête, devant une plus ancienne ou du même jour', () => {
  saveApplications([
    {
      id: 'old',
      company: 'Ancienne',
      position: 'Poste A',
      appliedAt: '2026-11-01',
      status: 'applied',
    },
    {
      id: 'same-day',
      company: 'Même jour',
      position: 'Poste B',
      appliedAt: '2026-12-01',
      status: 'applied',
    },
  ])
  render(<App />)

  fireEvent.change(screen.getByLabelText('Entreprise'), {
    target: { value: 'Nouvelle' },
  })
  fireEvent.change(screen.getByLabelText('Poste'), {
    target: { value: 'Poste C' },
  })
  fireEvent.change(screen.getByLabelText('Date de candidature'), {
    target: { value: '2026-12-01' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

  const [, ...rows] = screen.getAllByRole('row')
  expect(
    rows.map((row) => within(row).getAllByRole('cell')[0].textContent),
  ).toEqual(['Nouvelle', 'Même jour', 'Ancienne'])
})
