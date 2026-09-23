import type { BudgetStatus } from '../utils/finance'

interface ProgressBarProps {
  /** Ratio entre 0 et 1 (au-delà, la barre reste pleine). */
  ratio: number
  status?: BudgetStatus
  label?: string
}

const statusColors: Record<BudgetStatus, string> = {
  ok: 'bg-teal-700 dark:bg-teal-500',
  warning: 'bg-amber-500 dark:bg-amber-400',
  over: 'bg-red-700 dark:bg-red-500',
}

/** Barre de progression utilisée par les budgets et les objectifs. */
export function ProgressBar({ ratio, status = 'ok', label }: ProgressBarProps) {
  const percent = Math.min(Math.max(ratio, 0), 1) * 100
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className="h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700"
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${statusColors[status]}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
