import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFinance } from '../context/FinanceContext'
import { Card, CardHeader } from '../components/Card'
import { PageHeader } from '../components/PageHeader'
import { MonthPicker } from '../components/MonthPicker'
import { TransactionItem } from '../components/TransactionItem'
import { EmptyState } from '../components/EmptyState'
import { LinkButton } from '../components/Button'
import { ProgressBar } from '../components/ProgressBar'
import { formatAmount } from '../utils/format'
import { currentMonthKey, formatMonthLabel, formatMonthShort } from '../utils/dates'
import {
  balanceOf,
  budgetProgressForMonth,
  expensesByCategory,
  incomeOf,
  expenseOf,
  transactionsInMonth,
  monthlySeries,
} from '../utils/finance'
import { BalanceChart } from '../charts/BalanceChart'
import { CategoryPieChart } from '../charts/CategoryPieChart'

/**
 * Tableau de bord : la situation du mois en quelques secondes.
 * Tout est recalculé depuis les transactions (aucune stat stockée).
 */
export function DashboardPage() {
  const { transactions, categories, budgets, settings } = useFinance()
  const [month, setMonth] = useState(() => currentMonthKey())

  const monthTxs = useMemo(() => transactionsInMonth(transactions, month), [transactions, month])
  const monthIncome = incomeOf(monthTxs)
  const monthExpense = expenseOf(monthTxs)

  const savingsThisMonth = Math.max(monthIncome - monthExpense, 0)
  const total = balanceOf(transactions)

  const budgetsForMonth = useMemo(
    () => budgetProgressForMonth(budgets, transactions, month).slice(0, 4),
    [budgets, transactions, month],
  )

  const lastTransactions = useMemo(
    () => [...monthTxs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6),
    [monthTxs],
  )

  const pieData = useMemo(() => expensesByCategory(monthTxs, categories).slice(0, 6), [monthTxs, categories])

  const balanceSeriesData = useMemo(
    () => monthlySeries(transactions, month, 6).map((p) => ({ month: formatMonthShort(p.month), Solde: p.balance })),
    [transactions, month],
  )

  const hasAnyTransaction = transactions.length > 0

  if (!hasAnyTransaction) {
    return (
      <>
        <PageHeader title="Tableau de bord" />
        <EmptyState
          title="Aucune transaction pour le moment"
          description="Ajoutez votre première transaction pour commencer à suivre vos finances."
          action={<LinkButton to="/transactions">Ajouter une transaction</LinkButton>}
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description={`Situation de ${formatMonthLabel(month).toLowerCase()}`}
        action={<MonthPicker month={month} onChange={setMonth} maxMonth={currentMonthKey()} />}
      />

      {/* Ligne de chiffres clés */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-800">
          <p className="text-sm text-stone-500 dark:text-stone-400">Solde total</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-stone-900 tabular-nums dark:text-stone-50">
            {formatAmount(total, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">Depuis le début</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-800">
          <p className="text-sm text-stone-500 dark:text-stone-400">Revenus du mois</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-teal-800 tabular-nums dark:text-teal-400">
            + {formatAmount(monthIncome, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">{monthTxs.filter((t) => t.type === 'income').length} entrée(s)</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-800">
          <p className="text-sm text-stone-500 dark:text-stone-400">Dépenses du mois</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-orange-900 tabular-nums dark:text-orange-400">
            − {formatAmount(monthExpense, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
            {monthIncome > 0 ? `${Math.round((monthExpense / monthIncome) * 100)} % des revenus` : '—'}
          </p>
        </div>
      </div>

      {/* Graphique + répartition */}
      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="Évolution du solde"
            subtitle="6 derniers mois, solde cumulé"
            action={
              <span className="text-sm text-stone-500 dark:text-stone-400">
                {savingsThisMonth > 0 ? `${formatAmount(savingsThisMonth, settings.currency)} épargnés ce mois` : 'Mois sans épargne'}
              </span>
            }
          />
          <BalanceChart data={balanceSeriesData} currency={settings.currency} />
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader title="Dépenses par catégorie" subtitle={formatMonthLabel(month)} />
          {pieData.length > 0 ? (
            <CategoryPieChart data={pieData} currency={settings.currency} />
          ) : (
            <p className="py-10 text-center text-sm text-stone-500 dark:text-stone-400">Aucune dépense ce mois-ci.</p>
          )}
        </Card>
      </div>

      {/* Budgets du mois + dernières transactions */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Budgets du mois"
            action={
              <Link to="/budgets" className="text-sm font-medium text-teal-800 hover:underline dark:text-teal-400">
                Tout voir
              </Link>
            }
          />
          {budgetsForMonth.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Aucun budget défini pour ce mois.{' '}
              <Link to="/budgets" className="font-medium text-teal-800 hover:underline dark:text-teal-400">
                En définir un
              </Link>
            </p>
          ) : (
            <ul className="space-y-4">
              {budgetsForMonth.map(({ budget, spent, ratio, status, remaining }) => {
                const category = categories.find((c) => c.id === budget.categoryId)
                return (
                  <li key={budget.id}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium text-stone-800 dark:text-stone-200">{category?.name ?? 'Catégorie supprimée'}</span>
                      <span className="tabular-nums text-stone-500 dark:text-stone-400">
                        {formatAmount(spent, settings.currency)} / {formatAmount(budget.amount, settings.currency)}
                      </span>
                    </div>
                    <ProgressBar ratio={ratio} status={status} label={`Budget ${category?.name ?? ''}`} />
                    <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                      {status === 'over'
                        ? `Dépassé de ${formatAmount(Math.abs(remaining), settings.currency)}`
                        : `${formatAmount(remaining, settings.currency)} restants`}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Dernières transactions"
            action={
              <Link to="/transactions" className="text-sm font-medium text-teal-800 hover:underline dark:text-teal-400">
                Tout voir
              </Link>
            }
          />
          {lastTransactions.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">Aucune transaction ce mois-ci.</p>
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-stone-700/60">
              {lastTransactions.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  category={categories.find((c) => c.id === tx.categoryId)}
                  currency={settings.currency}
                />
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
