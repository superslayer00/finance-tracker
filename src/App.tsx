import { useEffect, useState } from 'react'
import Budgets from './components/Budgets'
import Charts from './components/Charts'
import Goals from './components/Goals'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import {
  currentMonth,
  formatEuro,
  monthLabel,
  monthSummary,
  round2,
  shiftMonth,
  totalBalance,
  transactionsInMonth,
} from './finance'
import { loadData, newId, sampleData, saveData } from './storage'
import type { FinanceData, Transaction } from './types'

export default function App() {
  const [data, setData] = useState<FinanceData>(loadData)
  const [month, setMonth] = useState(currentMonth())

  useEffect(() => {
    saveData(data)
  }, [data])

  const summary = monthSummary(data.transactions, month)
  const monthLines = transactionsInMonth(data.transactions, month).sort((a, b) => b.date.localeCompare(a.date))

  function addTransaction(line: Omit<Transaction, 'id'>) {
    setData((previous) => ({
      ...previous,
      transactions: [...previous.transactions, { ...line, id: newId() }],
    }))
  }

  function removeTransaction(id: string) {
    setData((previous) => ({
      ...previous,
      transactions: previous.transactions.filter((transaction) => transaction.id !== id),
    }))
  }

  function setBudget(category: string, limit: number) {
    setData((previous) => {
      const exists = previous.budgets.some((budget) => budget.category === category)
      const budgets = exists
        ? previous.budgets.map((budget) => (budget.category === category ? { ...budget, limit } : budget))
        : [...previous.budgets, { category, limit }]
      return { ...previous, budgets }
    })
  }

  function removeBudget(category: string) {
    setData((previous) => ({
      ...previous,
      budgets: previous.budgets.filter((budget) => budget.category !== category),
    }))
  }

  function addGoal(name: string, target: number) {
    setData((previous) => ({
      ...previous,
      goals: [...previous.goals, { id: newId(), name, target, saved: 0 }],
    }))
  }

  function adjustGoal(id: string, delta: number) {
    setData((previous) => ({
      ...previous,
      goals: previous.goals.map((goal) =>
        goal.id === id ? { ...goal, saved: Math.max(0, round2(goal.saved + delta)) } : goal,
      ),
    }))
  }

  function removeGoal(id: string) {
    setData((previous) => ({
      ...previous,
      goals: previous.goals.filter((goal) => goal.id !== id),
    }))
  }

  function resetData() {
    if (!window.confirm('Remplacer vos données par les exemples ?')) return
    setData(sampleData())
    setMonth(currentMonth())
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto max-w-6xl px-5 pt-8 pb-8 sm:px-8 sm:pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink pb-2 text-[0.68rem] uppercase tracking-[0.18em] text-muted">
          <span>Finance Tracker</span>
          <span className="normal-case tracking-normal">Carnet de comptes · rien ne quitte ce navigateur</span>
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-8">
          <div>
            <h1 className="font-display text-5xl leading-[0.95] font-semibold tracking-[-0.01em] break-words sm:text-6xl md:text-7xl">
              {monthLabel(month)}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMonth(shiftMonth(month, -1))}
                aria-label="Mois précédent"
                className="btn-quiet h-9 w-9 px-0 text-base"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setMonth(shiftMonth(month, 1))}
                aria-label="Mois suivant"
                className="btn-quiet h-9 w-9 px-0 text-base"
              >
                ›
              </button>
              {month !== currentMonth() ? (
                <button
                  type="button"
                  onClick={() => setMonth(currentMonth())}
                  className="ml-1 text-sm text-muted underline underline-offset-4 hover:text-ink"
                >
                  Revenir au mois en cours
                </button>
              ) : null}
            </div>
          </div>

          <dl className="flex flex-wrap gap-x-10 gap-y-5">
            <div>
              <dt className="label">Solde total</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums sm:text-3xl">
                {formatEuro(totalBalance(data.transactions))}
              </dd>
            </div>
            <div>
              <dt className="label">Revenus du mois</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-forest sm:text-3xl">
                {formatEuro(summary.income)}
              </dd>
            </div>
            <div>
              <dt className="label">Dépenses du mois</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-brick sm:text-3xl">
                {formatEuro(summary.expense)}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <section aria-labelledby="releve" className="min-w-0">
            <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-2">
              <h2 id="releve" className="font-display text-2xl font-semibold">
                Relevé du mois
              </h2>
              <span className="text-xs text-muted tabular-nums">
                {monthLines.length} ligne{monthLines.length > 1 ? 's' : ''}
              </span>
            </div>
            <TransactionForm onAdd={addTransaction} />
            <TransactionList items={monthLines} month={month} onDelete={removeTransaction} />
          </section>

          <div className="min-w-0 space-y-14">
            <Budgets
              budgets={data.budgets}
              transactions={data.transactions}
              month={month}
              onSetLimit={setBudget}
              onRemove={removeBudget}
            />
            <Goals goals={data.goals} onAdd={addGoal} onAdjust={adjustGoal} onRemove={removeGoal} />
          </div>
        </div>

        <Charts transactions={data.transactions} month={month} />
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-muted sm:px-8">
          <span>Finance Tracker · les données restent dans ce navigateur.</span>
          <button type="button" onClick={resetData} className="underline underline-offset-4 hover:text-ink">
            Recharger les exemples
          </button>
        </div>
      </footer>
    </div>
  )
}
