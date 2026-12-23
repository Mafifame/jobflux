import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App'
import { loadApplications } from './applications/storage'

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
