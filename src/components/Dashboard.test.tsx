import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { Application, Status } from '../applications/model'
import Dashboard from './Dashboard'

const make = (status: Status, id: string): Application => ({
  id,
  company: 'Acme',
  position: 'Poste',
  appliedAt: '2026-12-01',
  status,
})

test('affiche les 4 indicateurs avec leur valeur', () => {
  render(
    <Dashboard
      applications={[
        make('applied', '1'),
        make('interview', '2'),
        make('rejected', '3'),
        make('rejected', '4'),
        make('offer', '5'),
      ]}
    />,
  )

  const region = screen.getByRole('region', { name: 'Indicateurs' })
  const terms = within(region).getAllByRole('term')
  expect(
    terms.map((term) => [
      term.textContent,
      term.nextElementSibling?.textContent,
    ]),
  ).toEqual([
    ['Total', '5'],
    ['Entretiens', '1'],
    ['Refus', '2'],
    ['Acceptées', '1'],
  ])
})
