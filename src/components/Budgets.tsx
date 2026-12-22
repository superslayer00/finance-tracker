import { useState, type FormEvent } from 'react'
import { CATEGORIES, budgetProgress, formatEuro, round2 } from '../finance'
import type { Budget, BudgetStatus, Transaction } from '../types'

interface Props {
  budgets: Budget[]
  transactions: Transaction[]
  month: string
  onSetLimit: (category: string, limit: number) => void
  onRemove: (category: string) => void
}

const STATUS_STYLES: Record<BudgetStatus, { bar: string; text: string }> = {
  ok: { bar: 'bg-forest', text: 'text-muted' },
  warning: { bar: 'bg-ochre', text: 'text-ochre' },
  over: { bar: 'bg-brick', text: 'text-brick' },
}

export default function Budgets({ budgets, transactions, month, onSetLimit, onRemove }: Props) {
  const [category, setCategory] = useState(CATEGORIES.expense[0])
  const [limit, setLimit] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(limit.replace(',', '.'))
    if (!Number.isFinite(value) || value <= 0) return
    onSetLimit(category, round2(value))
    setLimit('')
  }

  return (
    <section aria-labelledby="budgets">
      <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-2">
        <h2 id="budgets" className="font-display text-2xl font-semibold">
          Budgets du mois
        </h2>
        <span className="text-xs text-muted">
          {budgets.length} plafond{budgets.length > 1 ? 's' : ''}
        </span>
      </div>

      {budgets.length === 0 ? (
        <p className="mt-5 text-sm text-muted">Aucun plafond défini. Choisissez une catégorie ci-dessous.</p>
      ) : (
        <ul className="mt-6 space-y-6">
          {budgets.map((budget) => {
            const progress = budgetProgress(budget, transactions, month)
            const styles = STATUS_STYLES[progress.status]
            return (
              <li key={budget.category}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[0.97rem] font-medium">{budget.category}</span>
                  <span className="text-sm tabular-nums">
                    {formatEuro(progress.spent)} <span className="text-muted">/ {formatEuro(budget.limit)}</span>
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-line">
                  <div className={`h-full ${styles.bar}`} style={{ width: `${Math.min(progress.ratio, 1) * 100}%` }} />
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-4 text-xs">
                  <span className={styles.text}>
                    {progress.status === 'ok' && `Il reste ${formatEuro(progress.remaining)}`}
                    {progress.status === 'warning' && `Attention : ${Math.round(progress.ratio * 100)} % du plafond`}
                    {progress.status === 'over' && `Dépassé de ${formatEuro(-progress.remaining)}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(budget.category)}
                    aria-label={`Retirer le budget ${budget.category}`}
                    className="text-muted underline underline-offset-4 hover:text-ink"
                  >
                    Retirer
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <form onSubmit={submit} className="mt-7 border-t border-line pt-5">
        <p className="label">Définir un plafond</p>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_6rem_auto] items-end gap-3">
          <label className="block min-w-0">
            <span className="sr-only">Catégorie</span>
            <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
              {CATEGORIES.expense.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-0">
            <span className="sr-only">Plafond mensuel en euros</span>
            <input
              className="field tabular-nums"
              type="number"
              min="1"
              step="0.01"
              inputMode="decimal"
              value={limit}
              onChange={(event) => setLimit(event.target.value)}
              placeholder="€ / mois"
              required
            />
          </label>
          <button type="submit" className="btn-quiet">
            Définir
          </button>
        </div>
      </form>
    </section>
  )
}
