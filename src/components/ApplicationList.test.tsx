import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import type { Application } from '../applications/model'
import ApplicationList from './ApplicationList'

const applications: Application[] = [
  {
    id: 'a1',
    company: 'Acme',
    position: 'Développeuse front',
    appliedAt: '2026-11-15',
    status: 'interview',
  },
  {
    id: 'a2',
    company: 'Globex',
    position: 'Développeur React',
    appliedAt: '2026-12-03',
    status: 'applied',
  },
  {
    id: 'a3',
    company: 'Initech',
    position: 'Intégrateur',
    appliedAt: '2026-11-15',
    status: 'rejected',
  },
]

function companiesInTable(): string[] {
  const [, ...rows] = screen.getAllByRole('row')
  return rows.map((row) => within(row).getAllByRole('cell')[0].textContent!)
}

function filterBy(label: string) {
  const select = screen.getByLabelText('Filtrer par statut')
  const option = within(select).getByRole<HTMLOptionElement>('option', {
    name: label,
  })
  fireEvent.change(select, { target: { value: option.value } })
}

describe('ApplicationList', () => {
  test('affiche un message quand il n’y a aucune candidature', () => {
    render(<ApplicationList applications={[]} onStatusChange={vi.fn()} />)

    expect(
      screen.getByText(/Aucune candidature pour le moment/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  test('affiche entreprise, poste, date au format français et statut', () => {
    render(
      <ApplicationList
        applications={[applications[1]]}
        onStatusChange={vi.fn()}
      />,
    )

    const [, row] = screen.getAllByRole('row')
    expect(within(row).getByText('Globex')).toBeInTheDocument()
    expect(within(row).getByText('Développeur React')).toBeInTheDocument()
    expect(within(row).getByText('03/12/2026')).toBeInTheDocument()
    expect(
      within(row).getByRole('combobox', {
        name: 'Statut de la candidature « Développeur React » chez Globex',
      }),
    ).toHaveDisplayValue('Envoyée')
  })

  test('trie de la plus récente à la plus ancienne, la dernière ajoutée d’abord à date égale', () => {
    render(
      <ApplicationList applications={applications} onStatusChange={vi.fn()} />,
    )

    expect(companiesInTable()).toEqual(['Globex', 'Initech', 'Acme'])
  })

  test('indique le nombre de candidatures affichées', () => {
    render(
      <ApplicationList applications={applications} onStatusChange={vi.fn()} />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('3 candidatures')
    filterBy('Refusée')
    expect(screen.getByRole('status')).toHaveTextContent('1 candidature sur 3')
  })

  test('filtre par statut, puis réaffiche tout avec « Tous »', () => {
    render(
      <ApplicationList applications={applications} onStatusChange={vi.fn()} />,
    )

    filterBy('Entretien')
    expect(companiesInTable()).toEqual(['Acme'])

    filterBy('Tous')
    expect(companiesInTable()).toEqual(['Globex', 'Initech', 'Acme'])
  })

  test('affiche un message quand le filtre ne donne aucun résultat', () => {
    render(
      <ApplicationList applications={applications} onStatusChange={vi.fn()} />,
    )

    filterBy('Offre')

    expect(
      screen.getByText(/Aucune candidature avec le statut « Offre »/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('0 candidature sur 3')
  })

  test('transmet le nouveau statut choisi', () => {
    const onStatusChange = vi.fn()
    render(
      <ApplicationList
        applications={applications}
        onStatusChange={onStatusChange}
      />,
    )

    fireEvent.change(
      screen.getByRole('combobox', {
        name: 'Statut de la candidature « Développeuse front » chez Acme',
      }),
      { target: { value: 'offer' } },
    )

    expect(onStatusChange).toHaveBeenCalledExactlyOnceWith('a1', 'offer')
  })
})
