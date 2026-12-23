import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import ApplicationForm from './ApplicationForm'

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))
}

describe('ApplicationForm', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 23, 10, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('associe un libellé à chaque champ et pré-remplit la date du jour', () => {
    render(<ApplicationForm onAdd={vi.fn()} />)

    expect(screen.getByLabelText('Entreprise')).toHaveValue('')
    expect(screen.getByLabelText('Poste')).toHaveValue('')
    expect(screen.getByLabelText('Date de candidature')).toHaveValue(
      '2026-12-23',
    )
  })

  test('transmet une candidature valide, sans les espaces superflus', () => {
    const onAdd = vi.fn()
    render(<ApplicationForm onAdd={onAdd} />)

    fill('Entreprise', '  Acme  ')
    fill('Poste', ' Développeuse front ')
    fill('Date de candidature', '2026-12-01')
    submit()

    expect(onAdd).toHaveBeenCalledExactlyOnceWith({
      company: 'Acme',
      position: 'Développeuse front',
      appliedAt: '2026-12-01',
    })
    expect(screen.getByRole('status')).toHaveTextContent(
      'Candidature « Développeuse front » chez Acme ajoutée.',
    )
  })

  test('réinitialise le formulaire après un ajout', () => {
    render(<ApplicationForm onAdd={vi.fn()} />)

    fill('Entreprise', 'Acme')
    fill('Poste', 'Développeuse front')
    fill('Date de candidature', '2026-12-01')
    submit()

    expect(screen.getByLabelText('Entreprise')).toHaveValue('')
    expect(screen.getByLabelText('Poste')).toHaveValue('')
    expect(screen.getByLabelText('Date de candidature')).toHaveValue(
      '2026-12-23',
    )
    expect(screen.getByLabelText('Entreprise')).toHaveFocus()
  })

  test.each([
    ['l’entreprise est vide', '', 'Développeuse front', '2026-12-01'],
    ['le poste ne contient que des espaces', 'Acme', '   ', '2026-12-01'],
    ['la date est vide', 'Acme', 'Développeuse front', ''],
  ])('refuse la soumission quand %s', (_, company, position, appliedAt) => {
    const onAdd = vi.fn()
    render(<ApplicationForm onAdd={onAdd} />)

    fill('Entreprise', company)
    fill('Poste', position)
    fill('Date de candidature', appliedAt)
    submit()

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Champs obligatoires : entreprise, poste et date valide.',
    )
  })

  test('marque le champ en erreur puis efface le message après un ajout valide', () => {
    render(<ApplicationForm onAdd={vi.fn()} />)

    fill('Poste', 'Développeuse front')
    submit()
    expect(screen.getByLabelText('Entreprise')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByLabelText('Poste')).toHaveAttribute(
      'aria-invalid',
      'false',
    )
    expect(screen.getByLabelText('Entreprise')).toHaveAccessibleDescription(
      'Champs obligatoires : entreprise, poste et date valide.',
    )

    fill('Entreprise', 'Acme')
    submit()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Entreprise')).not.toHaveAttribute(
      'aria-describedby',
    )
  })
})
