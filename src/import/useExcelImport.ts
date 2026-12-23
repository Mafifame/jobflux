import { useCallback, useRef, useState, type ChangeEvent } from 'react'
import { readApplicationsFile } from './excel'
import type { ImportedApplication, ImportIssue } from './parseWorkbook'

export type ImportState =
  | { kind: 'idle' }
  | { kind: 'reading'; fileName: string }
  | { kind: 'error'; fileName: string; error: string; issues: ImportIssue[] }
  | {
      kind: 'preview'
      fileName: string
      applications: ImportedApplication[]
      issues: ImportIssue[]
    }
  | { kind: 'done'; count: number; issues: ImportIssue[] }

/**
 * Choix d'un fichier, lecture, aperçu puis confirmation : rien n'est
 * remplacé tant que l'utilisateur n'a pas confirmé.
 */
export function useExcelImport(
  onConfirm: (applications: ImportedApplication[]) => void,
) {
  const [state, setState] = useState<ImportState>({ kind: 'idle' })
  const inputRef = useRef<HTMLInputElement>(null)
  // Ignore le résultat d'une lecture devenue obsolète (autre fichier choisi).
  const lastRequest = useRef(0)

  const openPicker = useCallback(() => inputRef.current?.click(), [])

  const handleFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      // Permet de choisir à nouveau le même fichier.
      event.target.value = ''
      if (!file) return

      const request = ++lastRequest.current
      setState({ kind: 'reading', fileName: file.name })
      const result = await readApplicationsFile(file)
      if (request !== lastRequest.current) return

      if (!result.ok) {
        setState({
          kind: 'error',
          fileName: file.name,
          error: result.error,
          issues: [],
        })
      } else if (result.applications.length === 0) {
        setState({
          kind: 'error',
          fileName: file.name,
          error:
            result.issues.length === 0
              ? 'Le fichier ne contient encore aucune candidature : le modèle est à remplir, puis à importer de nouveau.'
              : 'Aucune candidature valide n’a été trouvée dans ce fichier.',
          issues: result.issues,
        })
      } else {
        setState({ kind: 'preview', fileName: file.name, ...result })
      }
    },
    [],
  )

  const confirm = useCallback(() => {
    if (state.kind !== 'preview') return
    onConfirm(state.applications)
    setState({
      kind: 'done',
      count: state.applications.length,
      issues: state.issues,
    })
  }, [state, onConfirm])

  const dismiss = useCallback(() => {
    lastRequest.current++
    setState({ kind: 'idle' })
  }, [])

  return { state, inputRef, openPicker, handleFileChange, confirm, dismiss }
}
