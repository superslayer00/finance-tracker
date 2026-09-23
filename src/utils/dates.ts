/**
 * Petits utilitaires de dates. On travaille sur des chaînes ISO "yyyy-mm-dd"
 * (comme stockées dans localStorage) pour éviter les surprises de fuseaux
 * horaires liées à `new Date('2025-06-01')` et à Date.UTC.
 */

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** Date du jour au format ISO "yyyy-mm-dd". */
export function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
}

/** Mois courant au format "yyyy-mm". */
export function currentMonthKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`
}

/** Extrait "yyyy-mm" d'une date ISO "yyyy-mm-dd". */
export function monthKeyOf(isoDate: string): string {
  return isoDate.slice(0, 7)
}

/** Premier jour du mois au format ISO. */
export function firstDayOfMonth(month: string): string {
  return `${month}-01`
}

/** Dernier jour du mois au format ISO (gère les années bissextiles). */
export function lastDayOfMonth(month: string): string {
  const [year, mon] = month.split('-').map(Number)
  const lastDay = new Date(year, mon, 0).getDate()
  return `${month}-${pad2(lastDay)}`
}

/** Mois précédent, format "yyyy-mm". */
export function previousMonth(month: string): string {
  return nextMonth(month, -1)
}

/** Décale un mois de `count` mois (négatif = vers le passé). */
export function nextMonth(month: string, count: number): string {
  const [year, mon] = month.split('-').map(Number)
  const date = new Date(year, mon - 1 + count, 1)
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`
}

/**
 * Liste des N derniers mois (incluant `endMonth`), du plus ancien au plus récent.
 * Ex. lastMonths("2025-06", 3) => ["2025-04", "2025-05", "2025-06"]
 */
export function lastMonths(endMonth: string, count: number): string[] {
  const months: string[] = []
  let current = endMonth
  for (let i = 0; i < count; i++) {
    months.unshift(current)
    current = previousMonth(current)
  }
  return months
}

/** Intervalle [début, fin] des N derniers mois (incluant le mois courant). */
export function periodRange(endMonth: string, count: number): { from: string; to: string } {
  const months = lastMonths(endMonth, count)
  return { from: firstDayOfMonth(months[0]), to: lastDayOfMonth(endMonth) }
}

/** "2025-06" => "juin 2025" */
export function formatMonthLabel(month: string): string {
  const [year, mon] = month.split('-').map(Number)
  const label = new Date(year, mon - 1, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/** "2025-06" => "juin" (pour les axes de graphiques) */
export function formatMonthShort(month: string): string {
  const [year, mon] = month.split('-').map(Number)
  const label = new Date(year, mon - 1, 1).toLocaleDateString('fr-FR', { month: 'short' })
  return label.charAt(0).toUpperCase() + label.slice(1).replace('.', '')
}

/** "2025-06-14" => "14 juin 2025" */
export function formatDate(isoDate: string): string {
  const [year, mon, day] = isoDate.split('-').map(Number)
  const label = new Date(year, mon - 1, day).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return label
}
