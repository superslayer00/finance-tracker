import { useMemo, useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { PageHeader } from '../components/PageHeader'
import { Card, CardHeader } from '../components/Card'
import { IncomeExpenseChart } from '../charts/IncomeExpenseChart'
import { BalanceChart } from '../charts/BalanceChart'
import { CategoryPieChart } from '../charts/CategoryPieChart'
import { EmptyState } from '../components/EmptyState'
import { LinkButton } from '../components/Button'
import { expensesByCategory, incomeExpenseSeries, balanceSeries, transactionsBetween } from '../utils/finance'
import { currentMonthKey, firstDayOfMonth, lastMonths, formatMonthShort } from '../utils/dates'
import { formatAmount } from '../utils/format'

const PERIODS = [
  { value: 1, label: '1 mois' },
  { value: 3, label: '3 mois' },
  { value: 6, label: '6 mois' },
  { value: 12, label: '12 mois' },
]

/**
 * Page Analyse : trois graphiques, pas plus — comparer revenus et dépenses,
 * voir la tendance du solde, comprendre où part l'argent.
 */
export function AnalyticsPage() {
  const { transactions, categories, settings } = useFinance()
  const [period, setPeriod] = useState(6)
  const thisMonth = currentMonthKey()

  const monthsWindow = useMemo(() => lastMonths(thisMonth, period), [thisMonth, period])
  const range = { from: firstDayOfMonth(monthsWindow[0]), to: `${thisMonth}-31` }

  const periodTxs = useMemo(
    () => transactionsBetween(transactions, range.from, range.to),
    [transactions, range.from, range.to],
  )

  const barData = useMemo(
    () => incomeExpenseSeries(transactions, thisMonth, period).map((row) => ({ ...row, month: formatMonthShort(row.month) })),
    [transactions, thisMonth, period],
  )

  const lineData = useMemo(
    () => balanceSeries(transactions, thisMonth, period).map((row) => ({ ...row, month: formatMonthShort(row.month) })),
    [transactions, thisMonth, period],
  )

  const pieData = useMemo(
    () => expensesByCategory(periodTxs, categories).slice(0, 8),
    [periodTxs, categories],
  )

  const periodExpense = periodTxs.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0)
  const periodIncome = periodTxs.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0)

  if (transactions.length === 0) {
    return (
      <>
        <PageHeader title="Analyse" />
        <EmptyState
          title="Pas encore de données à analyser"
          description="Ajoutez des transactions pour voir apparaître les statistiques."
          action={<LinkButton to="/transactions">Ajouter une transaction</LinkButton>}
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Analyse"
        description="Comparaison mensuelle, tendance du solde et répartition des dépenses."
        action={
          <div role="radiogroup" aria-label="Période" className="flex rounded-md border border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-800">
            {PERIODS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={period === value}
                onClick={() => setPeriod(value)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors first:rounded-l-md last:rounded-r-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ${
                  period === value
                    ? 'bg-teal-800/10 text-teal-900 dark:bg-teal-400/10 dark:text-teal-300'
                    : 'text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap gap-6 text-sm text-stone-600 dark:text-stone-300">
        <p>
          Sur la période : <strong className="tabular-nums">{formatAmount(periodIncome, settings.currency)}</strong> de revenus,{' '}
          <strong className="tabular-nums">{formatAmount(periodExpense, settings.currency)}</strong> de dépenses.
        </p>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader title="Revenus vs dépenses" subtitle="Comparaison mois par mois" />
          <IncomeExpenseChart data={barData} currency={settings.currency} />
        </Card>

        <Card>
          <CardHeader title="Évolution du solde" subtitle="Solde cumulé à la fin de chaque mois" />
          <BalanceChart data={lineData} currency={settings.currency} />
        </Card>

        <Card>
          <CardHeader title="Répartition des dépenses" subtitle="Par catégorie, sur la période choisie" />
          {pieData.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-500 dark:text-stone-400">Aucune dépense sur la période.</p>
          ) : (
            <CategoryPieChart data={pieData} currency={settings.currency} orientation="row" />
          )}
        </Card>
      </div>
    </>
  )
}
