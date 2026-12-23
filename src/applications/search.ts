import type { Application } from './model'

/** Minuscules, sans accents ni espaces superflus : « Énergie » → « energie ». */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Vrai si l'entreprise ou le poste contient la recherche (vide : tout). */
export function matchesQuery(application: Application, query: string): boolean {
  const needle = normalizeText(query)
  if (needle === '') return true
  return (
    normalizeText(application.company).includes(needle) ||
    normalizeText(application.position).includes(needle)
  )
}
