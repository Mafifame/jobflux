// Outils de test : fabrique des fichiers .xlsx fictifs, jamais de vraies données.
import writeXlsxFile from 'write-excel-file/universal-single-thread'
import type { CellValue } from '../import/parseWorkbook'

export async function buildWorkbook(
  sheets: { sheet: string; data: CellValue[][] }[],
): Promise<ArrayBuffer> {
  return writeXlsxFile(
    sheets.map(({ sheet, data }) => ({
      sheet,
      data: data.map((row) =>
        row.map((value) =>
          value === null
            ? null
            : value instanceof Date
              ? { value, type: Date, format: 'dd/mm/yyyy' }
              : { value },
        ),
      ),
    })),
  ).toArrayBuffer()
}

export async function buildXlsxFile(
  sheets: { sheet: string; data: CellValue[][] }[],
  name = 'suivi.xlsx',
): Promise<File> {
  return new File([await buildWorkbook(sheets)], name, {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}

/** Date Excel : minuit UTC, comme à la lecture d'une cellule date. */
export const excelDate = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month - 1, day))
