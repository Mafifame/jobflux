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

function search(text: string) {
  fireEvent.change(
    screen.getByLabelText('Rechercher une entreprise ou un poste'),
    { target: { value: text } },
  )
}

describe('ApplicationList', () => {
  test('affiche un message quand il n’y a aucune candidature', () => {
    render(<ApplicationList applications={[]} onStatusChange={vi.fn()} />)

    expect(
      screen.getByText(
        /^Aucune candidature pour le moment\. Le bouton «\sNouvelle candidature\s» permet d’en ajouter une\.$/,
      ),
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

    filterBy('Acceptée')

    expect(
      screen.getByText('Aucune candidature ne correspond aux critères.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('0 candidature sur 3')
  })

  test('recherche par entreprise ou par poste, sans tenir compte des accents ni de la casse', () => {
    render(
      <ApplicationList applications={applications} onStatusChange={vi.fn()} />,
    )

    search('GLOBEX')
    expect(companiesInTable()).toEqual(['Globex'])

    search('integrateur')
    expect(companiesInTable()).toEqual(['Initech'])

    search('développeu')
    expect(companiesInTable()).toEqual(['Globex', 'Acme'])
    expect(screen.getByRole('status')).toHaveTextContent('2 candidatures sur 3')
  })

  test('combine la recherche et le filtre par statut', () => {
    render(
      <ApplicationList applications={applications} onStatusChange={vi.fn()} />,
    )

    search('développeu')
    filterBy('Entretien')

    expect(companiesInTable()).toEqual(['Acme'])
  })

  test('efface la recherche et le filtre depuis le message sans résultat', () => {
    render(
      <ApplicationList applications={applications} onStatusChange={vi.fn()} />,
    )

    search('inconnue')
    filterBy('Refusée')
    fireEvent.click(
      screen.getByRole('button', { name: 'Effacer la recherche et le filtre' }),
    )

    expect(companiesInTable()).toEqual(['Globex', 'Initech', 'Acme'])
    expect(
      screen.getByLabelText('Rechercher une entreprise ou un poste'),
    ).toHaveValue('')
    expect(screen.getByLabelText('Filtrer par statut')).toHaveValue('all')
    expect(
      screen.getByLabelText('Rechercher une entreprise ou un poste'),
    ).toHaveFocus()
  })

  test('affiche le message sans résultat pour une recherche seule', () => {
    render(
      <ApplicationList applications={applications} onStatusChange={vi.fn()} />,
    )

    search('zzz')

    expect(
      screen.getByText('Aucune candidature ne correspond aux critères.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('0 candidature sur 3')
  })

  test('affiche le statut sous forme de badge coloré qui garde son libellé', () => {
    render(
      <ApplicationList
        applications={[applications[2]]}
        onStatusChange={vi.fn()}
      />,
    )

    const badge = screen.getByRole('combobox', {
      name: 'Statut de la candidature « Intégrateur » chez Initech',
    })
    expect(badge).toHaveClass('status--rejected')
    expect(badge).toHaveDisplayValue('Refusée')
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
