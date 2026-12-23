import type { Application } from './model'

export interface ApplicationStats {
  total: number
  interviews: number
  rejections: number
  accepted: number
}

export function computeStats(applications: Application[]): ApplicationStats {
  const count = (status: Application['status']) =>
    applications.filter((application) => application.status === status).length
  return {
    total: applications.length,
    interviews: count('interview'),
    rejections: count('rejected'),
    accepted: count('offer'),
  }
}
