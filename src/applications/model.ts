export const STATUSES = ['applied', 'interview', 'offer', 'rejected'] as const

export type Status = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<Status, string> = {
  applied: 'Envoyée',
  interview: 'Entretien',
  offer: 'Acceptée',
  rejected: 'Refusée',
}

export interface Application {
  id: string
  company: string
  position: string
  /** Date de candidature au format AAAA-MM-JJ. */
  appliedAt: string
  status: Status
}

export type NewApplication = Pick<
  Application,
  'company' | 'position' | 'appliedAt'
>

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Vrai pour une date AAAA-MM-JJ qui existe dans le calendrier. */
export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

function isFilledString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

export function isStatus(value: unknown): value is Status {
  return STATUSES.includes(value as Status)
}

export function isApplication(value: unknown): value is Application {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    isFilledString(candidate.id) &&
    isFilledString(candidate.company) &&
    isFilledString(candidate.position) &&
    isIsoDate(candidate.appliedAt) &&
    isStatus(candidate.status)
  )
}
