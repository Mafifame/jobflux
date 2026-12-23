import { useCallback, useId, useRef, useState } from 'react'
import {
  containsDemoData,
  createDemoApplications,
  isDemoApplication,
} from './applications/demo'
import { createId } from './applications/id'
import type { Application } from './applications/model'
import { useApplications } from './applications/useApplications'
import ApplicationForm from './components/ApplicationForm'
import ApplicationList from './components/ApplicationList'
import Dashboard from './components/Dashboard'
import DataSection from './components/DataSection'
import DemoBanner from './components/DemoBanner'
import ImportPanel from './components/ImportPanel'
import { downloadTemplate } from './import/excel'
import type { ImportedApplication } from './import/parseWorkbook'
import { useExcelImport } from './import/useExcelImport'

/** Message de confirmation, ou null s'il n'y a rien à perdre. */
function resetConfirmation(applications: Application[]): string | null {
  const count = applications.length
  if (count === 0) return null
  if (applications.every(isDemoApplication)) {
    return 'Réinitialiser la démo ?\n\nLes modifications apportées aux données de démonstration seront perdues.'
  }
  const current =
    count === 1
      ? 'La candidature actuelle sera remplacée'
      : `Les ${count} candidatures actuelles seront remplacées`
  return `Réinitialiser la démo ?\n\n${current} par des données de démonstration fictives et définitivement perdue${count === 1 ? '' : 's'}.`
}

function App() {
  const { applications, addApplication, updateStatus, replaceApplications } =
    useApplications()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const formPanelId = useId()
  const [templateError, setTemplateError] = useState('')
  const importButtonRef = useRef<HTMLButtonElement>(null)

  const importApplications = useCallback(
    (imported: ImportedApplication[]) => {
      replaceApplications(
        imported.map((application) => ({ ...application, id: createId() })),
      )
    },
    [replaceApplications],
  )
  const {
    state: importState,
    inputRef: excelInputRef,
    openPicker,
    handleFileChange,
    confirm: confirmImport,
    dismiss: dismissImport,
  } = useExcelImport(importApplications)

  // Quand le panneau d'import se ferme, le focus revient sur le bouton d'import.
  function handleDismissImport() {
    dismissImport()
    importButtonRef.current?.focus()
  }

  async function handleDownloadTemplate() {
    setTemplateError('')
    try {
      await downloadTemplate()
    } catch {
      setTemplateError(
        'Le modèle n’a pas pu être généré : nouvel essai possible dans un instant.',
      )
    }
  }

  function handleResetDemo() {
    const message = resetConfirmation(applications)
    if (message === null || window.confirm(message)) {
      replaceApplications(createDemoApplications())
    }
  }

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
              ref={importButtonRef}
              type="button"
              className="button button--secondary"
              onClick={openPicker}
            >
              Importer un fichier Excel
            </button>
            <input
              ref={excelInputRef}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="visually-hidden"
              tabIndex={-1}
              aria-hidden="true"
              data-testid="excel-input"
              onChange={handleFileChange}
            />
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
          <p>Suivi des candidatures et de leur avancement.</p>
        </div>

        {containsDemoData(applications) && <DemoBanner />}

        <ImportPanel
          state={importState}
          currentCount={applications.length}
          currentIsDemo={applications.every(isDemoApplication)}
          onConfirm={confirmImport}
          onDismiss={handleDismissImport}
          onDownloadTemplate={handleDownloadTemplate}
          templateError={importState.kind === 'error' ? templateError : ''}
        />

        <div id={formPanelId}>
          {isFormOpen && <ApplicationForm onAdd={addApplication} autoFocus />}
        </div>

        <Dashboard applications={applications} />
        <ApplicationList
          applications={applications}
          onStatusChange={updateStatus}
        />

        <DataSection
          onDownloadTemplate={handleDownloadTemplate}
          onResetDemo={handleResetDemo}
          templateError={importState.kind === 'error' ? '' : templateError}
        />
      </main>
    </>
  )
}

export default App
