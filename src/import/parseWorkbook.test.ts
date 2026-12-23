import { describe, expect, test } from 'vitest'
import { excelDate } from '../test/workbook'
import { parseWorkbook, type CellValue } from './parseWorkbook'

const HEADER = [
  'Entreprise',
  'Poste',
  'Date',
  'Statut',
  'Lien',
  'Lieu',
  'Notes',
]

function parse(rows: CellValue[][], header: CellValue[] = HEADER) {
  return parseWorkbook([
    { sheet: 'À postuler', data: [['autre']] },
    { sheet: 'Candidatures', data: [header, ...rows] },
  ])
}

describe('parseWorkbook', () => {
  test('lit la feuille « Candidatures » et ignore Lieu et Notes', () => {
    const result = parse([
      [
        'Acme',
        'Développeuse',
        excelDate(2026, 12, 3),
        'Envoyée',
        null,
        'Paris',
        'RAS',
      ],
      [
        'Globex',
        'Intégrateur',
        excelDate(2026, 11, 20),
        'Refusée',
        'https://exemple.test/offre',
        null,
        null,
      ],
    ])

    expect(result).toEqual({
      ok: true,
      applications: [
        {
          company: 'Acme',
          position: 'Développeuse',
          appliedAt: '2026-12-03',
          status: 'applied',
        },
        {
          company: 'Globex',
          position: 'Intégrateur',
          appliedAt: '2026-11-20',
          status: 'rejected',
          link: 'https://exemple.test/offre',
        },
      ],
      issues: [],
    })
  })

  test('reconnaît les en-têtes sans tenir compte de la casse, des accents ni de l’ordre', () => {
    const result = parse(
      [['Développeur', 'Initech', 'Accepté', '05/12/2026']],
      ['  POSTE ', 'Société', 'État', 'DATE'],
    )
    expect(result.ok && result.applications).toEqual([
      {
        company: 'Initech',
        position: 'Développeur',
        appliedAt: '2026-12-05',
        status: 'offer',
      },
    ])
  })

  test('accepte les dates en texte JJ/MM/AAAA ou AAAA-MM-JJ et les numéros de série Excel', () => {
    const result = parse([
      ['A', 'P', '3/1/2026', 'Envoyée'],
      ['B', 'P', '2026-02-28', 'Envoyée'],
      ['C', 'P', 46024, 'Envoyée'],
    ])
    expect(result.ok && result.applications.map((a) => a.appliedAt)).toEqual([
      '2026-01-03',
      '2026-02-28',
      '2026-01-02',
    ])
  })

  test('refuse un nombre isolé hors de la plage de dates plausible', () => {
    const result = parse([['A', 'P', 2024, 'Envoyée']])
    expect(result.ok && result.issues).toEqual([
      { row: 2, message: 'date invalide « 2024 »', skipped: true },
    ])
  })

  test('complète un lien « www. » saisi sans protocole', () => {
    const result = parse([
      ['A', 'P', '01/12/2026', 'Envoyée', 'www.exemple.test/offre'],
    ])
    expect(result.ok && result.applications[0].link).toBe(
      'https://www.exemple.test/offre',
    )
  })

  test.each([
    ['Refus', 'rejected'],
    ['refusé', 'rejected'],
    ['Non retenue', 'rejected'],
    ['ACCEPTÉE', 'offer'],
    ['Accepté', 'offer'],
    ['Entretien', 'interview'],
    ['Postulé', 'applied'],
  ])('reconnaît le statut %j', (status, expected) => {
    const result = parse([['A', 'P', '01/12/2026', status]])
    expect(result.ok && result.applications[0].status).toBe(expected)
  })

  test('signale les lignes incomplètes, les dates invalides et les statuts inconnus, sans planter', () => {
    const result = parse([
      ['Acme', 'Développeuse', excelDate(2026, 12, 3), 'Envoyée'],
      ['', 'Poste sans entreprise', '01/12/2026', 'Envoyée'],
      ['Globex', null, null, 'Envoyée'],
      ['Initech', 'Poste', '31/02/2026', 'Envoyée'],
      ['Umbrella', 'Poste', '01/12/2026', 'En réflexion'],
      [null, null, null, null, null, 'Lyon', 'seulement des notes'],
      [null, null, null, null],
    ])

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.applications.map((a) => a.company)).toEqual(['Acme'])
    expect(result.issues).toEqual([
      {
        row: 3,
        message: 'ligne incomplète (champ manquant : entreprise)',
        skipped: true,
      },
      {
        row: 4,
        message: 'ligne incomplète (champs manquants : poste, date)',
        skipped: true,
      },
      { row: 5, message: 'date invalide « 31/02/2026 »', skipped: true },
      { row: 6, message: 'statut inconnu « En réflexion »', skipped: true },
    ])
  })

  test('importe la ligne mais ignore et signale un lien qui n’est pas en http(s)', () => {
    const result = parse([
      ['Acme', 'Poste', '01/12/2026', 'Envoyée', 'javascript:alert(1)'],
    ])
    expect(result.ok && result.applications[0]).not.toHaveProperty('link')
    expect(result.ok && result.issues).toEqual([
      {
        row: 2,
        message: 'lien ignoré : seuls les liens http(s) sont acceptés',
        skipped: false,
      },
    ])
  })

  test('refuse un classeur sans feuille « Candidatures »', () => {
    expect(parseWorkbook([{ sheet: 'Feuil1', data: [HEADER] }])).toEqual({
      ok: false,
      error: 'La feuille « Candidatures » est introuvable dans ce fichier.',
    })
  })

  test('trouve la feuille malgré la casse et les espaces', () => {
    const result = parseWorkbook([
      {
        sheet: ' candidatures ',
        data: [HEADER, ['A', 'P', '01/12/2026', 'Refus']],
      },
    ])
    expect(result.ok).toBe(true)
  })

  test('refuse une feuille vide', () => {
    expect(parseWorkbook([{ sheet: 'Candidatures', data: [] }])).toEqual({
      ok: false,
      error: 'La feuille « Candidatures » est vide.',
    })
  })

  test('signale les colonnes obligatoires manquantes', () => {
    expect(parse([], ['Entreprise', 'Lieu', 'Date'])).toEqual({
      ok: false,
      error: 'Colonnes obligatoires manquantes : Poste, Statut.',
    })
  })

  test('numérote les lignes depuis l’en-tête réel s’il y a des lignes vides au-dessus', () => {
    const result = parseWorkbook([
      {
        sheet: 'Candidatures',
        data: [[null, null], HEADER, ['A', 'P', 'pas une date', 'Envoyée']],
      },
    ])
    expect(result.ok && result.issues[0].row).toBe(3)
  })
})
