import { todayIsoDate } from './date'
import type { Application, Status } from './model'

/** Préfixe des identifiants de démo : permet de savoir si la démo est affichée. */
export const DEMO_ID_PREFIX = 'demo-'

/**
 * Candidatures fictives : entreprises inventées, aucune donnée réelle.
 * Les dates sont relatives au jour de la visite pour rester crédibles.
 */
const DEMO_ROWS: [string, string, number, Status][] = [
  ['Nordelle Studio', 'Développeur·se front-end React', 2, 'applied'],
  ['Atelier Brume', 'Ingénieur·e web', 5, 'interview'],
  ['Kovalt Énergie', 'Développeur·se full-stack TypeScript', 8, 'offer'],
  ['Pixelune', 'Intégrateur·rice UI', 12, 'rejected'],
  ['Verdane Santé', 'Développeur·se mobile', 15, 'applied'],
  ['Halo Mobilités', 'Développeur·se front-end junior', 19, 'interview'],
  ['Quartzine', 'Ingénieur·e qualité logicielle', 23, 'applied'],
  ['Bleu Sillon', 'Développeur·se React Native', 27, 'rejected'],
  ['Orbe Logistique', 'Développeur·se JavaScript', 33, 'interview'],
  ['Tessela Finance', 'Ingénieur·e front-end', 40, 'applied'],
  ['Mirabelle Labs', 'Développeur·se design system', 48, 'rejected'],
]

function daysAgo(days: number, today: Date): string {
  const date = new Date(today)
  date.setDate(date.getDate() - days)
  return todayIsoDate(date)
}

export function createDemoApplications(
  today: Date = new Date(),
): Application[] {
  // Ordre d'ajout : de la plus ancienne à la plus récente.
  return DEMO_ROWS.map(([company, position, days, status], index) => ({
    id: `${DEMO_ID_PREFIX}${index + 1}`,
    company,
    position,
    appliedAt: daysAgo(days, today),
    status,
  })).reverse()
}

export function isDemoApplication(application: Application): boolean {
  return application.id.startsWith(DEMO_ID_PREFIX)
}

export function containsDemoData(applications: Application[]): boolean {
  return applications.some(isDemoApplication)
}
