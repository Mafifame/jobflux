import { isHttpUrl, isIsoDate, type Status } from '../applications/model'
import { normalizeText } from '../applications/search'

/** Valeur d'une cellule telle que la renvoie la lecture du fichier. */
export type CellValue = string | number | boolean | Date | null

export interface WorkbookSheet {
  sheet: string
  data: CellValue[][]
}

export interface ImportedApplication {
  company: string
  position: string
  appliedAt: string
  status: Status
  link?: string
}

export interface ImportIssue {
  /** Numéro de ligne dans Excel (1 = ligne d'en-tête). */
  row: number
  message: string
  /** Vrai si la ligne n'a pas été importée ; faux pour un simple avertissement. */
  skipped: boolean
}

export type ImportResult =
  | { ok: true; applications: ImportedApplication[]; issues: ImportIssue[] }
  | { ok: false; error: string }

export const SHEET_NAME = 'Candidatures'

type Field = 'company' | 'position' | 'appliedAt' | 'status' | 'link'

/** En-têtes reconnus (normalisés : minuscules, sans accents). */
const HEADER_ALIASES: Record<Field, string[]> = {
  company: ['entreprise', 'societe', 'company'],
  position: ['poste', 'intitule', 'intitule du poste', 'position'],
  appliedAt: ['date', 'date de candidature', 'date candidature'],
  status: ['statut', 'etat', 'status'],
  link: ['lien', 'url', 'lien de l offre', 'link'],
}

const REQUIRED_FIELDS: Field[] = ['company', 'position', 'appliedAt', 'status']

const FIELD_LABELS: Record<Field, string> = {
  company: 'Entreprise',
  position: 'Poste',
  appliedAt: 'Date',
  status: 'Statut',
  link: 'Lien',
}

/** Statuts reconnus (normalisés) et leurs synonymes usuels. */
const STATUS_ALIASES: Record<Status, string[]> = {
  applied: ['envoyee', 'envoye', 'candidature envoyee', 'postule', 'postulee'],
  interview: ['entretien', 'entretiens', 'entretien prevu', 'en entretien'],
  offer: ['acceptee', 'accepte', 'offre', 'offre recue', 'embauche'],
  rejected: [
    'refusee',
    'refuse',
    'refus',
    'rejetee',
    'rejete',
    'non retenu',
    'non retenue',
  ],
}

function normalizeHeader(value: CellValue): string {
  return typeof value === 'string'
    ? normalizeText(value.replace(/[’']/g, ' '))
    : ''
}

function cellText(value: CellValue): string {
  if (value === null) return ''
  if (value instanceof Date) return value.toISOString()
  return String(value).trim()
}

function isBlank(value: CellValue): boolean {
  return cellText(value) === ''
}

function parseStatus(value: CellValue): Status | null {
  const normalized = normalizeHeader(value)
  for (const [status, aliases] of Object.entries(STATUS_ALIASES)) {
    if (aliases.includes(normalized)) return status as Status
  }
  return null
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Excel range les dates en jours depuis le 30/12/1899. */
const EXCEL_EPOCH_MS = Date.UTC(1899, 11, 30)
const DAY_MS = 86_400_000
const MIN_SERIAL = 32_874 // 01/01/1990
const MAX_SERIAL = 73_051 // 31/12/2099

function parseDate(value: CellValue): string | null {
  let iso: string | null = null
  if (value instanceof Date) {
    // Les dates Excel n'ont pas de fuseau : la lecture les place à minuit UTC.
    if (Number.isNaN(value.getTime())) return null
    iso = `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}`
  } else if (typeof value === 'number') {
    // Numéro de série Excel d'une cellule non formatée en date, limité à
    // 1990–2100 : un nombre isolé (« 2024 ») n'est pas pris pour une date.
    if (value < MIN_SERIAL || value > MAX_SERIAL) return null
    const date = new Date(EXCEL_EPOCH_MS + Math.floor(value) * DAY_MS)
    iso = date.toISOString().slice(0, 10)
  } else if (typeof value === 'string') {
    const text = value.trim()
    const french = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text)
    if (french) {
      iso = `${french[3]}-${pad(Number(french[2]))}-${pad(Number(french[1]))}`
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      iso = text
    }
  }
  return iso !== null && isIsoDate(iso) ? iso : null
}

function findSheet(sheets: WorkbookSheet[]): WorkbookSheet | undefined {
  const expected = normalizeText(SHEET_NAME)
  return sheets.find((sheet) => normalizeText(sheet.sheet) === expected)
}

function mapColumns(header: CellValue[]): Partial<Record<Field, number>> {
  const columns: Partial<Record<Field, number>> = {}
  header.forEach((cell, index) => {
    const name = normalizeHeader(cell)
    for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
      const key = field as Field
      if (columns[key] === undefined && aliases.includes(name)) {
        columns[key] = index
      }
    }
  })
  return columns
}

/**
 * Lit la feuille « Candidatures » : une ligne d'en-tête puis une candidature
 * par ligne. Ne lève jamais d'erreur : chaque problème est décrit.
 */
export function parseWorkbook(sheets: WorkbookSheet[]): ImportResult {
  const sheet = findSheet(sheets)
  if (!sheet) {
    return {
      ok: false,
      error: `La feuille « ${SHEET_NAME} » est introuvable dans ce fichier.`,
    }
  }

  const headerIndex = sheet.data.findIndex((row) => !row.every(isBlank))
  if (headerIndex === -1) {
    return { ok: false, error: `La feuille « ${SHEET_NAME} » est vide.` }
  }

  const columns = mapColumns(sheet.data[headerIndex])
  const missing = REQUIRED_FIELDS.filter(
    (field) => columns[field] === undefined,
  )
  if (missing.length > 0) {
    const labels = missing.map((field) => FIELD_LABELS[field]).join(', ')
    return {
      ok: false,
      error: `Colonne${missing.length > 1 ? 's' : ''} obligatoire${missing.length > 1 ? 's' : ''} manquante${missing.length > 1 ? 's' : ''} : ${labels}.`,
    }
  }

  const applications: ImportedApplication[] = []
  const issues: ImportIssue[] = []
  const cell = (row: CellValue[], field: Field): CellValue => {
    const index = columns[field]
    return index === undefined ? null : (row[index] ?? null)
  }

  sheet.data.slice(headerIndex + 1).forEach((row, offset) => {
    const rowNumber = headerIndex + offset + 2
    const used: Field[] = ['company', 'position', 'appliedAt', 'status', 'link']
    if (used.every((field) => isBlank(cell(row, field)))) return

    const company = cellText(cell(row, 'company'))
    const position = cellText(cell(row, 'position'))
    const rawDate = cell(row, 'appliedAt')
    const rawStatus = cell(row, 'status')

    const empty = REQUIRED_FIELDS.filter((field) => isBlank(cell(row, field)))
    if (empty.length > 0) {
      const labels = empty.map((field) => FIELD_LABELS[field].toLowerCase())
      issues.push({
        row: rowNumber,
        message: `ligne incomplète (champ${empty.length > 1 ? 's' : ''} manquant${empty.length > 1 ? 's' : ''} : ${labels.join(', ')})`,
        skipped: true,
      })
      return
    }

    const appliedAt = parseDate(rawDate)
    if (appliedAt === null) {
      issues.push({
        row: rowNumber,
        message: `date invalide « ${cellText(rawDate)} »`,
        skipped: true,
      })
      return
    }

    const status = parseStatus(rawStatus)
    if (status === null) {
      issues.push({
        row: rowNumber,
        message: `statut inconnu « ${cellText(rawStatus)} »`,
        skipped: true,
      })
      return
    }

    const application: ImportedApplication = {
      company,
      position,
      appliedAt,
      status,
    }
    const rawLink = cellText(cell(row, 'link'))
    // « www.exemple.fr » saisi sans protocole : on suppose https.
    const link = /^www\./i.test(rawLink) ? `https://${rawLink}` : rawLink
    if (link !== '') {
      if (isHttpUrl(link)) {
        application.link = link
      } else {
        issues.push({
          row: rowNumber,
          message: 'lien ignoré : seuls les liens http(s) sont acceptés',
          skipped: false,
        })
      }
    }
    applications.push(application)
  })

  return { ok: true, applications, issues }
}
