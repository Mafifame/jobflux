/** Date du jour au format AAAA-MM-JJ, dans le fuseau horaire local. */
export function todayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Convertit une date AAAA-MM-JJ au format français JJ/MM/AAAA. */
export function formatFrenchDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}
