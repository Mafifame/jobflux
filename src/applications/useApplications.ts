import { useCallback, useEffect, useRef, useState } from 'react'
import type { Application, NewApplication, Status } from './model'
import { createDemoApplications } from './demo'
import {
  hasStoredApplications,
  loadApplications,
  saveApplications,
} from './storage'

function createId(): string {
  // randomUUID n'existe qu'en contexte sécurisé (HTTPS ou localhost) :
  // repli pour un serveur de dev ouvert sur le réseau local.
  return (
    crypto.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  )
}

export function useApplications() {
  // Première visite : données de démonstration ; sinon, les données enregistrées.
  const [applications, setApplications] = useState(() =>
    hasStoredApplications() ? loadApplications() : createDemoApplications(),
  )
  const loaded = useRef(applications)

  useEffect(() => {
    // Ne pas réécrire le stockage au montage : la liste chargée a pu être
    // filtrée (entrées invalides), et on écraserait les données d'origine.
    if (applications !== loaded.current) saveApplications(applications)
  }, [applications])

  const addApplication = useCallback((input: NewApplication) => {
    const application: Application = {
      ...input,
      id: createId(),
      status: 'applied',
    }
    setApplications((current) => [...current, application])
  }, [])

  const updateStatus = useCallback((id: string, status: Status) => {
    setApplications((current) =>
      current.map((application) =>
        application.id === id ? { ...application, status } : application,
      ),
    )
  }, [])

  /** Remplace toutes les candidatures (réinitialisation de la démo, import). */
  const replaceApplications = useCallback((next: Application[]) => {
    setApplications(next)
  }, [])

  return { applications, addApplication, updateStatus, replaceApplications }
}
