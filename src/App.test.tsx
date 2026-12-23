import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import type { Application } from './applications/model'
import { loadApplications, saveApplications } from './applications/storage'
import { buildXlsxFile, excelDate } from './test/workbook'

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
      expect.stringContaining('La candidature actuelle sera remplacée'),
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

describe('import Excel', () => {
  const sheetRows = [
    ['Entreprise', 'Poste', 'Date', 'Statut', 'Lien', 'Lieu', 'Notes'],
    [
      'Fictive SA',
      'Analyste',
      excelDate(2026, 12, 10),
      'Envoyée',
      'https://exemple.test/1',
      'Lyon',
      'note',
    ],
    [
      'Imaginaire SARL',
      'Développeuse',
      excelDate(2026, 12, 1),
      'Refusée',
      null,
      null,
      null,
    ],
    [
      '',
      'Sans entreprise',
      excelDate(2026, 12, 2),
      'Envoyée',
      null,
      null,
      null,
    ],
  ]

  async function chooseFile() {
    const file = await buildXlsxFile([
      { sheet: 'Candidatures', data: sheetRows },
    ])
    fireEvent.change(screen.getByTestId('excel-input'), {
      target: { files: [file] },
    })
    return screen.findByRole('heading', { name: 'Vérifier l’import' })
  }

  beforeEach(() => {
    localStorage.clear() // part de la démo
  })

  test('montre un résumé, puis remplace la démo après confirmation', async () => {
    render(<App />)
    const heading = await chooseFile()

    expect(heading).toHaveFocus()
    expect(
      screen.getByText(/2 candidatures valides, 1 ligne ignorée/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Ligne 4 : ligne incomplète (champ manquant : entreprise) — ligne ignorée',
      ),
    ).toBeInTheDocument()
    // Rien n'est remplacé avant la confirmation.
    expect(
      screen.getByRole('region', { name: 'Mode démonstration' }),
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: 'Remplacer par ces 2 candidatures' }),
    )

    expect(
      screen.getByRole('heading', { name: 'Import terminé' }),
    ).toBeInTheDocument()
    expect(indicator('Total')).toBe('2')
    expect(indicator('Refus')).toBe('1')
    expect(
      screen.queryByRole('region', { name: 'Mode démonstration' }),
    ).not.toBeInTheDocument()
    expect(
      loadApplications()
        .map((a) => a.company)
        .sort(),
    ).toEqual(['Fictive SA', 'Imaginaire SARL'])
    const link = screen.getByRole('link', {
      name: 'Voir l’offre « Analyste » chez Fictive SA (nouvel onglet)',
    })
    expect(link).toHaveAttribute('href', 'https://exemple.test/1')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('ne change rien si l’import est annulé', async () => {
    saveApplications([
      {
        id: 'a1',
        company: 'Acme',
        position: 'Développeuse front',
        appliedAt: '2026-12-01',
        status: 'applied',
      },
    ])
    render(<App />)
    await chooseFile()

    expect(
      screen.getByText(
        /La candidature actuelle sera remplacée et définitivement perdue/,
      ),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))

    expect(
      screen.getByRole('button', { name: 'Importer un fichier Excel' }),
    ).toHaveFocus()

    expect(
      screen.queryByRole('heading', { name: 'Vérifier l’import' }),
    ).not.toBeInTheDocument()
    expect(indicator('Total')).toBe('1')
    expect(loadApplications().map((a) => a.company)).toEqual(['Acme'])
  })

  test('affiche une erreur claire pour un fichier non pris en charge', async () => {
    render(<App />)
    fireEvent.change(screen.getByTestId('excel-input'), {
      target: { files: [new File(['x'], 'suivi.ods')] },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Format non pris en charge : seuls les fichiers Excel .xlsx sont acceptés.',
    )
    expect(
      screen.getAllByRole('button', { name: 'Télécharger le modèle Excel' }),
    ).toHaveLength(2)
  })

  test('signale qu’aucune ligne n’est valide', async () => {
    render(<App />)
    const file = await buildXlsxFile([
      {
        sheet: 'Candidatures',
        data: [sheetRows[0], ['X', 'Y', excelDate(2026, 12, 1), 'Inconnu']],
      },
    ])
    fireEvent.change(screen.getByTestId('excel-input'), {
      target: { files: [file] },
    })

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Aucune candidature valide',
      ),
    )
    expect(
      screen.getByText(/Ligne 2 : statut inconnu « Inconnu »/),
    ).toBeInTheDocument()
  })

  test('explique quoi faire quand le modèle est importé vide', async () => {
    render(<App />)
    const file = await buildXlsxFile([
      {
        sheet: 'Candidatures',
        data: [['Entreprise', 'Poste', 'Date', 'Statut', 'Lien']],
      },
    ])
    fireEvent.change(screen.getByTestId('excel-input'), {
      target: { files: [file] },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Le fichier ne contient encore aucune candidature : le modèle est à remplir, puis à importer de nouveau.',
    )
  })

  test('limite la liste des problèmes affichés', async () => {
    render(<App />)
    const badRows = Array.from({ length: 53 }, (_, i) => [
      `Société ${i}`,
      'Poste',
      excelDate(2026, 12, 1),
      'Inconnu',
    ])
    const file = await buildXlsxFile([
      {
        sheet: 'Candidatures',
        data: [sheetRows[0], sheetRows[1], ...badRows],
      },
    ])
    fireEvent.change(screen.getByTestId('excel-input'), {
      target: { files: [file] },
    })

    await screen.findByRole('heading', { name: 'Vérifier l’import' })
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(51)
    expect(items.at(-1)).toHaveTextContent('… et 3 autres lignes signalées.')
  })
})

describe('style neutre', () => {
  // Ni tutoiement, ni vouvoiement, ni première personne dans l'interface.
  const nonNeutral =
    /\b(vous|votre|vos|tu|ton|ta|tes|toi|mes|mon|ma|nous|notre|nos)\b|\b\p{L}+ez\b/iu

  test('textes de la démo', () => {
    localStorage.clear()
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 2, name: 'Candidatures' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Suivi des candidatures et de leur avancement.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Mode démonstration' }),
    ).toHaveTextContent(
      'Données de démonstration fictives. Un import Excel les remplace par des candidatures réelles.',
    )
    expect(screen.getByRole('region', { name: 'Données' })).toHaveTextContent(
      'Les candidatures sont enregistrées uniquement dans ce navigateur',
    )
    expect(document.body.textContent).not.toMatch(nonNeutral)
  })

  test('textes de la liste vide, du formulaire et des erreurs', async () => {
    render(<App />)
    fireEvent.click(
      screen.getByRole('button', { name: 'Nouvelle candidature' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))
    // Fait échouer la génération du modèle pour afficher son message d'erreur.
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      throw new Error('échec simulé')
    })
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Télécharger le modèle Excel' })[0],
    )
    expect(
      await screen.findByText(
        'Le modèle n’a pas pu être généré. Nouvel essai possible.',
      ),
    ).toBeInTheDocument()

    const texts = [
      document.body.textContent,
      ...[...document.querySelectorAll('[aria-label], [placeholder]')].map(
        (el) =>
          `${el.getAttribute('aria-label') ?? ''} ${el.getAttribute('placeholder') ?? ''}`,
      ),
    ]
    for (const text of texts) expect(text).not.toMatch(nonNeutral)
    vi.restoreAllMocks()
  })
})
