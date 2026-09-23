import { formatMonthLabel } from '../utils/dates'

interface MonthPickerProps {
  month: string
  onChange: (month: string) => void
  /** Empêche d'aller dans le futur (par défaut : jusqu'au mois courant). */
  maxMonth?: string
}

/** Sélecteur « ‹ juin 2025 › » utilisé sur le dashboard et l'analyse. */
export function MonthPicker({ month, onChange, maxMonth }: MonthPickerProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-800">
      <button
        type="button"
        onClick={() => onChange(shiftMonth(month, -1))}
        aria-label="Mois précédent"
        className="rounded-l-md px-2.5 py-1.5 text-stone-500 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 dark:text-stone-400 dark:hover:bg-stone-700"
      >
        ‹
      </button>
      <span className="min-w-28 px-1 text-center text-sm font-medium text-stone-800 tabular-nums dark:text-stone-200">
        {formatMonthLabel(month)}
      </span>
      <button
        type="button"
        onClick={() => onChange(shiftMonth(month, 1))}
        aria-label="Mois suivant"
        disabled={maxMonth !== undefined && month >= maxMonth}
        className="rounded-r-md px-2.5 py-1.5 text-stone-500 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:cursor-not-allowed disabled:opacity-40 dark:text-stone-400 dark:hover:bg-stone-700"
      >
        ›
      </button>
    </div>
  )
}

function shiftMonth(month: string, delta: number): string {
  const [year, mon] = month.split('-').map(Number)
  const date = new Date(year, mon - 1 + delta, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}
