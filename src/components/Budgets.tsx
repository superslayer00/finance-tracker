import { useState, type FormEvent } from 'react'
import { CATEGORIES, budgetProgress, formatEuro, round2 } from '../finance'
import type { Budget, Transaction } from '../types'

interface Props {
  budgets: Budget[]
  transactions: Transaction[]
  month: string
  onSetLimit: (category: string, limit: number) => void
  onRemove: (category: string) => void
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
    <section className="panel" aria-labelledby="budgets-titre">
      <div className="panel-head">
        <h2 id="budgets-titre">Budgets du mois</h2>
        <span className="panel-count">
          {budgets.length} plafond{budgets.length > 1 ? 's' : ''}
        </span>
      </div>

      {budgets.length === 0 ? (
        <p className="empty">Aucun plafond défini pour l’instant.</p>
      ) : (
        <div className="items">
          {budgets.map((budget) => {
            const progress = budgetProgress(budget, transactions, month)
            return (
              <div className="item" key={budget.category}>
                <div className="item-head">
                  <strong>{budget.category}</strong>
                  <span className="item-amount mono">
                    {formatEuro(progress.spent)} <span>/ {formatEuro(budget.limit)}</span>
                  </span>
                </div>
                <div className="progress">
                  <span className={progress.status} style={{ width: `${Math.min(progress.ratio, 1) * 100}%` }} />
                </div>
                <div className="item-foot">
                  <span
                    className={
                      progress.status === 'over'
                        ? 'over-text'
                        : progress.status === 'warning'
                          ? 'warning-text'
                          : ''
                    }
                  >
                    {progress.status === 'ok' && `Reste ${formatEuro(progress.remaining)}`}
                    {progress.status === 'warning' && `${Math.round(progress.ratio * 100)} % du plafond utilisé`}
                    {progress.status === 'over' && `Dépassé de ${formatEuro(-progress.remaining)}`}
                  </span>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => onRemove(budget.category)}
                    aria-label={`Retirer le budget ${budget.category}`}
                  >
                    Retirer
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <form className="inline-form" onSubmit={submit}>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Catégorie du budget"
        >
          {CATEGORIES.expense.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <input
          className="mono"
          type="number"
          min="1"
          step="0.01"
          inputMode="decimal"
          value={limit}
          onChange={(event) => setLimit(event.target.value)}
          placeholder="Plafond €"
          aria-label="Plafond mensuel en euros"
          required
        />
        <button type="submit" className="btn btn-small">
          Définir
        </button>
      </form>
    </section>
  )
}
