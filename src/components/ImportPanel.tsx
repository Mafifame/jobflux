import { useEffect, useId, useRef } from 'react'
import type { ImportIssue } from '../import/parseWorkbook'
import type { ImportState } from '../import/useExcelImport'

interface ImportPanelProps {
  state: ImportState
  /** Nombre de candidatures actuelles, et si ce ne sont que des données de démo. */
  currentCount: number
  currentIsDemo: boolean
  onConfirm: () => void
  onDismiss: () => void
  onDownloadTemplate: () => void
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count > 1 ? 's' : ''}`
}

function previewSummary(valid: number, issues: ImportIssue[]): string {
  const skipped = issues.filter((issue) => issue.skipped).length
  const validText = `${plural(valid, 'candidature')} ${valid > 1 ? 'valides' : 'valide'}`
  return skipped === 0
    ? `${validText}.`
    : `${validText}, ${plural(skipped, 'ligne')} ${skipped > 1 ? 'ignorées' : 'ignorée'}.`
}

function replacementWarning(count: number, isDemo: boolean): string {
  if (isDemo || count === 0) {
    return 'Les données actuelles seront remplacées par celles du fichier.'
  }
  return count === 1
    ? 'Votre candidature actuelle sera remplacée et définitivement perdue.'
    : `Vos ${count} candidatures actuelles seront remplacées et définitivement perdues.`
}

function IssueList({ issues }: { issues: ImportIssue[] }) {
  if (issues.length === 0) return null
  return (
    <ul className="import-issues">
      {issues.map((issue) => (
        <li key={`${issue.row}-${issue.message}`}>
          Ligne {issue.row} : {issue.message}
          {issue.skipped ? ' — ligne ignorée' : ''}
        </li>
      ))}
    </ul>
  )
}

function ImportPanel({
  state,
  currentCount,
  currentIsDemo,
  onConfirm,
  onDismiss,
  onDownloadTemplate,
}: ImportPanelProps) {
  const titleId = useId()
  const titleRef = useRef<HTMLHeadingElement>(null)

  // Annonce le résultat en plaçant le focus sur le titre du panneau.
  useEffect(() => {
    if (state.kind !== 'idle' && state.kind !== 'reading') {
      titleRef.current?.focus()
    }
  }, [state.kind])

  if (state.kind === 'idle') return null

  const title = (text: string) => (
    <h2 id={titleId} ref={titleRef} tabIndex={-1}>
      {text}
    </h2>
  )

  return (
    <section
      className="card import-panel"
      aria-labelledby={titleId}
      aria-busy={state.kind === 'reading'}
    >
      {state.kind === 'reading' && (
        <>
          {title('Import Excel')}
          <p role="status">Lecture de « {state.fileName} »…</p>
        </>
      )}

      {state.kind === 'error' && (
        <>
          {title('Import impossible')}
          <p role="alert" className="import-error">
            {state.error}
          </p>
          <IssueList issues={state.issues} />
          <p>
            Le fichier doit contenir une feuille « Candidatures » avec les
            colonnes Entreprise, Poste, Date, Statut et, si vous le souhaitez,
            Lien.
          </p>
          <div className="import-actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={onDownloadTemplate}
            >
              Télécharger le modèle Excel
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={onDismiss}
            >
              Fermer
            </button>
          </div>
        </>
      )}

      {state.kind === 'preview' && (
        <>
          {title('Vérifier l’import')}
          <p>
            <strong>{state.fileName}</strong> :{' '}
            {previewSummary(state.applications.length, state.issues)}
          </p>
          <IssueList issues={state.issues} />
          <p className="import-warning">
            {replacementWarning(currentCount, currentIsDemo)} Les données
            restent dans ce navigateur : rien n’est envoyé sur internet.
          </p>
          <div className="import-actions">
            <button
              type="button"
              className="button button--primary"
              onClick={onConfirm}
            >
              Remplacer par ces{' '}
              {plural(state.applications.length, 'candidature')}
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={onDismiss}
            >
              Annuler
            </button>
          </div>
        </>
      )}

      {state.kind === 'done' && (
        <>
          {title('Import terminé')}
          <p role="status">
            {plural(state.count, 'candidature')} importée
            {state.count > 1 ? 's' : ''}.
          </p>
          <IssueList issues={state.issues} />
          <div className="import-actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={onDismiss}
            >
              Fermer
            </button>
          </div>
        </>
      )}
    </section>
  )
}

export default ImportPanel
