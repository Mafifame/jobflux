import { useCallback, useEffect, useState } from 'react'
import type { Application, NewApplication, Status } from './model'
import { loadApplications, saveApplications } from './storage'

export function useApplications() {
  const [applications, setApplications] = useState(loadApplications)

  useEffect(() => {
    saveApplications(applications)
  }, [applications])

  const addApplication = useCallback((input: NewApplication) => {
    const application: Application = {
      ...input,
      id: crypto.randomUUID(),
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

  return { applications, addApplication, updateStatus }
}
