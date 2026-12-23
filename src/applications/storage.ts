import { isApplication, type Application } from './model'

export const STORAGE_KEY = 'jobflux:applications:v1'

/**
 * Lit les candidatures enregistrées. Ne lève jamais d'erreur : une donnée
 * absente, illisible ou d'un autre format donne une liste vide, et les
 * entrées mal formées sont ignorées.
 */
export function loadApplications(): Application[] {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return []
  }
  if (raw === null) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }
  return Array.isArray(parsed) ? parsed.filter(isApplication) : []
}

/**
 * Vrai si des candidatures ont déjà été enregistrées, même une liste vide ou
 * illisible : seule une première visite (clé absente) reçoit la démo.
 */
export function hasStoredApplications(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}

export function saveApplications(applications: Application[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
  } catch (error) {
    // Stockage plein ou indisponible : l'application reste utilisable,
    // seules les données de la session en cours seront perdues.
    console.error('Impossible d’enregistrer les candidatures', error)
  }
}
