import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import type { Application } from './applications/model'
import { loadApplications, saveApplications } from './applications/storage'

// Par défaut, on part d'une liste vide déjà enregistrée (pas de démo).
beforeEach(() => {
  saveApplications([])
})

function openForm() {
  fireEvent.click(screen.getByRole('button', { name: 'Nouvelle candidature' }))
}

function indicator(label: string): string | null {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling!
    .textContent
}

test('affiche la marque et le titre du tableau de bord', () => {
  render(<App />)

  expect(screen.getByText('JobFlux')).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { level: 1, name: 'Tableau de bord' }),
  ).toBeInTheDocument()
})

test('ouvre le formulaire depuis l’en-tête, avec le focus sur le premier champ', () => {
  render(<App />)
  const toggle = screen.getByRole('button', { name: 'Nouvelle candidature' })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByLabelText('Entreprise')).not.toBeInTheDocument()

  fireEvent.click(toggle)

  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByLabelText('Entreprise')).toHaveFocus()

  fireEvent.click(toggle)
  expect(screen.queryByLabelText('Entreprise')).not.toBeInTheDocument()
})

test('met à jour les indicateurs après un ajout et un changement de statut', () => {
  render(<App />)
  expect(indicator('Total')).toBe('0')

  openForm()
  fireEvent.change(screen.getByLabelText('Entreprise'), {
    target: { value: 'Acme' },
  })
  fireEvent.change(screen.getByLabelText('Poste'), {
    target: { value: 'Développeuse front' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

  expect(indicator('Total')).toBe('1')
  expect(indicator('Entretiens')).toBe('0')

  fireEvent.change(
    screen.getByRole('combobox', {
      name: 'Statut de la candidature « Développeuse front » chez Acme',
    }),
    { target: { value: 'interview' } },
  )

  expect(indicator('Entretiens')).toBe('1')
})

test('enregistre une candidature ajoutée via le formulaire', () => {
  render(<App />)
  openForm()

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
  openForm()

  fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

  expect(screen.getByRole('alert')).toBeInTheDocument()
  expect(loadApplications()).toEqual([])
})

test('affiche la candidature ajoutée dans la liste', () => {
  render(<App />)
  openForm()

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
  openForm()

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

const acme: Application = {
  id: 'a1',
  company: 'Acme',
  position: 'Développeuse front',
  appliedAt: '2026-12-01',
  status: 'applied',
}

function clickReset() {
  fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser la démo' }))
}

describe('démonstration', () => {
  beforeEach(() => {
    localStorage.clear() // première visite
  })

  test('charge la démo à la première visite, avec un bandeau et tous les statuts', () => {
    render(<App />)

    expect(
      screen.getByRole('region', { name: 'Mode démonstration' }),
    ).toBeInTheDocument()
    expect(Number(indicator('Total'))).toBeGreaterThanOrEqual(10)
    for (const label of ['Entretiens', 'Refus', 'Acceptées']) {
      expect(Number(indicator(label))).toBeGreaterThan(0)
    }
    const statuses = screen
      .getAllByRole('combobox', { name: /^Statut de la candidature/ })
      .map((select) => (select as HTMLSelectElement).value)
    expect(new Set(statuses)).toEqual(
      new Set(['applied', 'interview', 'offer', 'rejected']),
    )
  })

  test('ne remplace jamais des données existantes', () => {
    saveApplications([acme])
    render(<App />)

    expect(indicator('Total')).toBe('1')
    expect(
      screen.queryByRole('region', { name: 'Mode démonstration' }),
    ).not.toBeInTheDocument()
  })

  test('conserve un changement de statut fait sur la démo après rechargement', () => {
    const { unmount } = render(<App />)
    const [first] = screen.getAllByRole('combobox', {
      name: /^Statut de la candidature/,
    })
    const name = first.getAttribute('aria-label')!
    fireEvent.change(first, { target: { value: 'offer' } })
    const saved = loadApplications()
    expect(saved.length).toBeGreaterThanOrEqual(10)

    unmount()
    render(<App />)

    expect(screen.getByRole('combobox', { name })).toHaveDisplayValue(
      'Acceptée',
    )
    expect(loadApplications()).toEqual(saved)
  })

  test('réinitialise la démo après confirmation', () => {
    saveApplications([acme])
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)

    clickReset()

    expect(confirm).toHaveBeenCalledWith(
      expect.stringContaining('Votre candidature actuelle sera remplacée'),
    )
    expect(confirm).toHaveBeenCalledWith(
      expect.stringContaining('définitivement perdue'),
    )
    expect(screen.queryByText('Acme')).not.toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Mode démonstration' }),
    ).toBeInTheDocument()
    expect(loadApplications().every((a) => a.id.startsWith('demo-'))).toBe(true)
  })

  test('ne change rien si la réinitialisation est annulée', () => {
    saveApplications([acme])
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<App />)

    clickReset()

    expect(screen.getByText('Acme')).toBeInTheDocument()
    expect(loadApplications()).toEqual([acme])
  })

  test('confirme sans parler de données perdues quand seule la démo est affichée', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)

    clickReset()

    expect(confirm).toHaveBeenCalledWith(
      expect.stringContaining(
        'modifications apportées aux données de démonstration',
      ),
    )
  })

  test('charge la démo sans confirmation quand la liste est vide', () => {
    saveApplications([])
    const confirm = vi.spyOn(window, 'confirm')
    render(<App />)

    clickReset()

    expect(confirm).not.toHaveBeenCalled()
    expect(Number(indicator('Total'))).toBeGreaterThanOrEqual(10)
  })
})
