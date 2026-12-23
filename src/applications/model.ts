export const STATUSES = ['applied', 'interview', 'offer', 'rejected'] as const

export type Status = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<Status, string> = {
  applied: 'Envoyée',
  interview: 'Entretien',
  offer: 'Offre',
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

export function isStatus(value: unknown): value is Status {
  return STATUSES.includes(value as Status)
}

export function isApplication(value: unknown): value is Application {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    candidate.id !== '' &&
    typeof candidate.company === 'string' &&
    typeof candidate.position === 'string' &&
    typeof candidate.appliedAt === 'string' &&
    DATE_PATTERN.test(candidate.appliedAt) &&
    isStatus(candidate.status)
  )
}
