import { useId, useRef, useState } from 'react'
import { formatFrenchDate } from '../applications/date'
import {
  isStatus,
  STATUS_LABELS,
  STATUSES,
  type Application,
  type Status,
} from '../applications/model'
import { matchesQuery } from '../applications/search'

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
  const [query, setQuery] = useState('')
  const titleId = useId()
  const searchId = useId()
  const filterId = useId()
  const searchInput = useRef<HTMLInputElement>(null)

  const visible = sortByMostRecent(
    applications.filter(
      (application) =>
        (filter === 'all' || application.status === filter) &&
        matchesQuery(application, query),
    ),
  )
  const isFiltered = filter !== 'all' || query.trim() !== ''

  return (
    <section className="card" aria-labelledby={titleId}>
      <div className="card__header">
        <h2 id={titleId}>Mes candidatures</h2>
        {applications.length > 0 && (
          <p role="status" className="list-count">
            {isFiltered
              ? `${countLabel(visible.length)} sur ${applications.length}`
              : countLabel(visible.length)}
          </p>
        )}
      </div>

      {applications.length === 0 ? (
        <p className="empty">
          {
            'Aucune candidature pour le moment. Ajoutez-en une avec le bouton «\u00a0Nouvelle candidature\u00a0».'
          }
        </p>
      ) : (
        <>
          <div className="toolbar">
            <div className="search">
              <label htmlFor={searchId} className="visually-hidden">
                Rechercher une entreprise ou un poste
              </label>
              <svg
                className="search__icon"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <circle
                  cx="7"
                  cy="7"
                  r="5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M11 11l3 3"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <input
                ref={searchInput}
                id={searchId}
                type="search"
                placeholder="Entreprise ou poste"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="field-inline">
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
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="empty">
              <p>Aucune candidature ne correspond à vos critères.</p>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => {
                  setQuery('')
                  setFilter('all')
                  searchInput.current?.focus()
                }}
              >
                Effacer la recherche et le filtre
              </button>
            </div>
          ) : (
            // Rôles explicites : en mobile, display: block ferait perdre la
            // sémantique de tableau à certains lecteurs d'écran (Safari).
            <table className="applications-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">
                    Entreprise
                  </th>
                  <th scope="col" role="columnheader">
                    Poste
                  </th>
                  <th scope="col" role="columnheader">
                    Date
                  </th>
                  <th scope="col" role="columnheader">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {visible.map((application) => (
                  <tr key={application.id} role="row">
                    <td
                      data-label="Entreprise"
                      className="cell-company"
                      role="cell"
                    >
                      {application.company}
                    </td>
                    <td data-label="Poste" role="cell">
                      <span className="cell-position">
                        {application.position}
                        {application.link && (
                          <a
                            className="offer-link"
                            href={application.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Voir l’offre « ${application.position} » chez ${application.company} (nouvel onglet)`}
                          >
                            Voir l’offre
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 12 12"
                              aria-hidden="true"
                            >
                              <path
                                d="M4.5 2.5h5v5M9.5 2.5l-7 7"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                fill="none"
                                strokeLinecap="round"
                              />
                            </svg>
                          </a>
                        )}
                      </span>
                    </td>
                    <td data-label="Date" className="cell-muted" role="cell">
                      <time dateTime={application.appliedAt}>
                        {formatFrenchDate(application.appliedAt)}
                      </time>
                    </td>
                    <td data-label="Statut" role="cell">
                      <select
                        className={`status-select status--${application.status}`}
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
