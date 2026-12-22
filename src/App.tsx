import { useEffect, useState } from 'react'
import Budgets from './components/Budgets'
import Goals from './components/Goals'
import Overview from './components/Overview'
import Transactions from './components/Transactions'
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
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Finance Tracker</span>
          <span className="topbar-note">Comptes personnels</span>
        </div>
      </header>

      <main className="page">
        <div className="page-head">
          <div className="month-nav">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMonth(shiftMonth(month, -1))}
              aria-label="Mois précédent"
            >
              ‹
            </button>
            <h1>{monthLabel(month)}</h1>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMonth(shiftMonth(month, 1))}
              aria-label="Mois suivant"
            >
              ›
            </button>
            {month !== currentMonth() ? (
              <button type="button" className="link-btn" onClick={() => setMonth(currentMonth())}>
                Revenir au mois en cours
              </button>
            ) : null}
          </div>
        </div>

        <dl className="stats">
          <div className="stat">
            <dt>Solde total</dt>
            <dd>{formatEuro(totalBalance(data.transactions))}</dd>
          </div>
          <div className="stat">
            <dt>Revenus du mois</dt>
            <dd className="pos">{formatEuro(summary.income)}</dd>
          </div>
          <div className="stat">
            <dt>Dépenses du mois</dt>
            <dd>{formatEuro(summary.expense)}</dd>
          </div>
        </dl>

        <div className="columns">
          <Transactions items={monthLines} month={month} onAdd={addTransaction} onDelete={removeTransaction} />
          <aside className="side">
            <Budgets
              budgets={data.budgets}
              transactions={data.transactions}
              month={month}
              onSetLimit={setBudget}
              onRemove={removeBudget}
            />
            <Goals goals={data.goals} onAdd={addGoal} onAdjust={adjustGoal} onRemove={removeGoal} />
          </aside>
        </div>

        <Overview transactions={data.transactions} month={month} />
      </main>

      <footer className="page-footer">
        <div className="footer-inner">
          <span>Finance Tracker · les données restent dans ce navigateur.</span>
          <button type="button" className="link-btn" onClick={resetData}>
            Recharger les exemples
          </button>
        </div>
      </footer>
    </div>
  )
}
