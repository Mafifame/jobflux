import readXlsxFile from 'read-excel-file/universal-single-thread'
import { describe, expect, test } from 'vitest'
import { buildXlsxFile, excelDate } from '../test/workbook'
import {
  createTemplate,
  MAX_FILE_SIZE,
  readApplicationsFile,
  TEMPLATE_HEADERS,
} from './excel'
import { parseWorkbook } from './parseWorkbook'

describe('readApplicationsFile', () => {
  test('lit un vrai fichier .xlsx fictif', async () => {
    const file = await buildXlsxFile([
      { sheet: 'Mode d’emploi', data: [['Lisez-moi']] },
      {
        sheet: 'Candidatures',
        data: [
          ['Entreprise', 'Poste', 'Date', 'Statut', 'Lien', 'Lieu', 'Notes'],
          [
            'Acme',
            'Développeuse',
            excelDate(2026, 12, 3),
            'Envoyée',
            null,
            'Paris',
            'x',
          ],
          [
            'Globex',
            'Intégrateur',
            excelDate(2026, 11, 20),
            'Statut bizarre',
            null,
            null,
            null,
          ],
        ],
      },
    ])

    const result = await readApplicationsFile(file)

    expect(result).toEqual({
      ok: true,
      applications: [
        {
          company: 'Acme',
          position: 'Développeuse',
          appliedAt: '2026-12-03',
          status: 'applied',
        },
      ],
      issues: [
        { row: 3, message: 'statut inconnu « Statut bizarre »', skipped: true },
      ],
    })
  })

  test('refuse un fichier qui n’est pas un .xlsx', async () => {
    const file = new File(['a;b'], 'suivi.csv', { type: 'text/csv' })
    expect(await readApplicationsFile(file)).toEqual({
      ok: false,
      error:
        'Format non pris en charge : seuls les fichiers Excel .xlsx sont acceptés.',
    })
  })

  test('refuse un fichier trop volumineux', async () => {
    const file = new File([new Uint8Array(MAX_FILE_SIZE + 1)], 'gros.xlsx')
    const result = await readApplicationsFile(file)
    expect(result.ok).toBe(false)
  })

  test('ne plante pas sur un faux .xlsx', async () => {
    const file = new File(['pas un classeur'], 'faux.xlsx')
    const result = await readApplicationsFile(file)
    expect(result).toEqual({
      ok: false,
      error: expect.stringContaining('Impossible de lire ce fichier'),
    })
  })

  test('ne plante pas sur un fichier vide', async () => {
    const result = await readApplicationsFile(new File([], 'vide.xlsx'))
    expect(result.ok).toBe(false)
  })
})

describe('createTemplate', () => {
  test('génère un classeur vide au bon format, réimportable', async () => {
    const blob = await createTemplate()
    const sheets = await readXlsxFile(await blob.arrayBuffer())

    expect(sheets).toEqual([
      { sheet: 'Candidatures', data: [TEMPLATE_HEADERS] },
    ])
    expect(parseWorkbook(sheets)).toEqual({
      ok: true,
      applications: [],
      issues: [],
    })
  })
})
