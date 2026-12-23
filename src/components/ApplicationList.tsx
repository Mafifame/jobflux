import { useId, useState } from 'react'
import { formatFrenchDate } from '../applications/date'
import {
  isStatus,
  STATUS_LABELS,
  STATUSES,
  type Application,
  type Status,
} from '../applications/model'

type Filter = Status | 'all'

interface ApplicationListProps {
  applications: Application[]
  onStatusChange: (id: string, status: Status) => void
}

/**
 * De la plus récente à la plus ancienne ; à date égale, la dernière ajoutée
 * d'abord. Suppose que `applications` est dans l'ordre d'ajout (le tri de
 * Array.prototype.sort est stable).
 */
function sortByMostRecent(applications: Application[]): Application[] {
  return [...applications]
    .reverse()
    .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt))
}

function countLabel(count: number): string {
  return `${count} candidature${count > 1 ? 's' : ''}`
}

function ApplicationList({
  applications,
  onStatusChange,
}: ApplicationListProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const titleId = useId()
  const filterId = useId()

  const visible = sortByMostRecent(
    filter === 'all'
      ? applications
      : applications.filter((application) => application.status === filter),
  )

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId}>Mes candidatures</h2>

      {applications.length === 0 ? (
        <p>
          Aucune candidature pour le moment. Ajoutez-en une avec le formulaire
          ci-dessus.
        </p>
      ) : (
        <>
          <div className="list-toolbar">
            <label htmlFor={filterId}>Filtrer par statut</label>
            <select
              id={filterId}
              value={filter}
              onChange={(event) => {
                const value = event.target.value
                setFilter(isStatus(value) ? value : 'all')
              }}
            >
              <option value="all">Tous</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            <p role="status" className="list-count">
              {filter === 'all'
                ? countLabel(visible.length)
                : `${countLabel(visible.length)} sur ${applications.length}`}
            </p>
          </div>

          {filter !== 'all' && visible.length === 0 ? (
            <p>{`Aucune candidature avec le statut «\u00a0${STATUS_LABELS[filter]}\u00a0».`}</p>
          ) : (
            <table className="applications-table">
              <thead>
                <tr>
                  <th scope="col">Entreprise</th>
                  <th scope="col">Poste</th>
                  <th scope="col">Date de candidature</th>
                  <th scope="col">Statut</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((application) => (
                  <tr key={application.id}>
                    <td>{application.company}</td>
                    <td>{application.position}</td>
                    <td>
                      <time dateTime={application.appliedAt}>
                        {formatFrenchDate(application.appliedAt)}
                      </time>
                    </td>
                    <td>
                      <select
                        aria-label={`Statut de la candidature « ${application.position} » chez ${application.company}`}
                        value={application.status}
                        onChange={(event) => {
                          const value = event.target.value
                          if (isStatus(value)) {
                            onStatusChange(application.id, value)
                          }
                        }}
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  )
}

export default ApplicationList
