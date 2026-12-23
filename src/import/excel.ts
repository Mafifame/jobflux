import {
  parseWorkbook,
  SHEET_NAME,
  type ImportResult,
  type WorkbookSheet,
} from './parseWorkbook'

/** Au-delà, un fichier de suivi n'est plus raisonnable dans le navigateur. */
export const MAX_FILE_SIZE = 5 * 1024 * 1024

export const TEMPLATE_HEADERS = [
  'Entreprise',
  'Poste',
  'Date',
  'Statut',
  'Lien',
]
export const TEMPLATE_FILE_NAME = 'modele-jobflux.xlsx'

/**
 * Lit un fichier .xlsx choisi par l'utilisateur, entièrement dans le
 * navigateur : rien n'est envoyé sur le réseau. Ne lève jamais d'erreur.
 */
export async function readApplicationsFile(file: File): Promise<ImportResult> {
  if (!/\.xlsx$/i.test(file.name)) {
    return {
      ok: false,
      error:
        'Format non pris en charge : seuls les fichiers Excel .xlsx sont acceptés.',
    }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, error: 'Fichier trop volumineux (5 Mo au maximum).' }
  }

  // La lecture se fait dans le fil principal : un fichier piégé (« bombe
  // zip ») pourrait figer l'onglet, mais c'est l'utilisateur qui choisit son
  // propre fichier, et la taille compressée est limitée ci-dessus.
  let sheets: WorkbookSheet[]
  try {
    const { default: readXlsxFile } =
      await import('read-excel-file/universal-single-thread')
    sheets = await readXlsxFile(await file.arrayBuffer())
  } catch {
    return {
      ok: false,
      error:
        'Impossible de lire ce fichier : il est peut-être endommagé ou n’est pas un vrai fichier .xlsx.',
    }
  }
  return parseWorkbook(sheets)
}

/** Génère un classeur vide au format attendu par l'import. */
export async function createTemplate(): Promise<Blob> {
  const { default: writeXlsxFile } =
    await import('write-excel-file/universal-single-thread')
  return writeXlsxFile(
    [TEMPLATE_HEADERS.map((value) => ({ value, fontWeight: 'bold' as const }))],
    {
      sheet: SHEET_NAME,
      columns: [
        { width: 28 },
        { width: 36 },
        { width: 14 },
        { width: 14 },
        { width: 48 },
      ],
      stickyRowsCount: 1,
    },
  ).toBlob()
}

/** Propose le modèle vide en téléchargement. */
export async function downloadTemplate(): Promise<void> {
  const blob = await createTemplate()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = TEMPLATE_FILE_NAME
  link.click()
  // Laisse au navigateur le temps de démarrer le téléchargement.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
