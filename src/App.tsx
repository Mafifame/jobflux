import { useId, useState } from 'react'
import { useApplications } from './applications/useApplications'
import ApplicationForm from './components/ApplicationForm'
import ApplicationList from './components/ApplicationList'
import Dashboard from './components/Dashboard'

function App() {
  const { applications, addApplication, updateStatus } = useApplications()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const formPanelId = useId()

  return (
    <>
      <header className="app-header">
        <div className="app-header__inner">
          <span className="brand">
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
              <rect width="28" height="28" rx="7" fill="currentColor" />
              <path
                d="M8 15l4 4 8-9"
                stroke="#fff"
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            JobFlux
          </span>
          <div className="app-header__actions">
            <button
              type="button"
              className="button button--primary"
              aria-expanded={isFormOpen}
              aria-controls={formPanelId}
              onClick={() => setIsFormOpen((open) => !open)}
            >
              {isFormOpen ? (
                'Fermer le formulaire'
              ) : (
                <>
                  <span aria-hidden="true">+ </span>Nouvelle candidature
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="page-title">
          <h1>Tableau de bord</h1>
          <p>Suivez vos candidatures et leur avancement.</p>
        </div>

        <div id={formPanelId}>
          {isFormOpen && <ApplicationForm onAdd={addApplication} autoFocus />}
        </div>

        <Dashboard applications={applications} />
        <ApplicationList
          applications={applications}
          onStatusChange={updateStatus}
        />
      </main>
    </>
  )
}

export default App
