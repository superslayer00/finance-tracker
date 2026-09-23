import { useMemo, useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import type { TransactionFilters, SortField, SortDirection } from '../utils/finance'
import { filterTransactions, sortTransactions, defaultFilters } from '../utils/finance'
import { PageHeader } from '../components/PageHeader'
import { Button, LinkButton } from '../components/Button'
import { TextField, SelectField } from '../components/Field'
import { TransactionFormModal } from '../components/TransactionFormModal'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Amount } from '../components/Amount'
import { CategoryBadge } from '../components/CategoryBadge'
import { EmptyState } from '../components/EmptyState'
import { formatDate } from '../utils/dates'
import { formatAmount } from '../utils/format'
import type { Transaction } from '../types'

/**
 * Page Transactions : liste complète avec recherche, filtres combinables
 * (type, catégorie, mois) et tri. Tableau sur desktop, cartes compactes
 * sur mobile.
 */
export function TransactionsPage() {
  const { transactions, categories, settings, deleteTransaction } = useFinance()

  const [filters, setFilters] = useState<TransactionFilters>(defaultFilters)
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const months = useMemo(() => {
    const set = new Set(transactions.map((tx) => tx.date.slice(0, 7)))
    return [...set].sort().reverse()
  }, [transactions])

  const visible = useMemo(
    () => sortTransactions(filterTransactions(transactions, filters), sortField, sortDirection),
    [transactions, filters, sortField, sortDirection],
  )

  const setFilter = <K extends keyof TransactionFilters>(key: K, value: TransactionFilters[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }))

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const hasFilters =
    filters.search !== '' || filters.type !== 'all' || filters.categoryId !== 'all' || filters.month !== 'all'

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const transactionToDelete = transactions.find((tx) => tx.id === pendingDelete)

  const monthsWithTransactions = transactions.length > 0

  if (!monthsWithTransactions) {
    return (
      <>
        <PageHeader title="Transactions" />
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
        title="Transactions"
        description={`${visible.length} transaction${visible.length > 1 ? 's' : ''} affichée${visible.length > 1 ? 's' : ''}`}
        action={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            + Ajouter
          </Button>
        }
      />

      {/* Recherche et filtres */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <TextField
          id="filter-search"
          label="Recherche"
          placeholder="Amazon, Netflix…"
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
        />
        <SelectField
          id="filter-type"
          label="Type"
          value={filters.type}
          onChange={(e) => setFilter('type', e.target.value as TransactionFilters['type'])}
        >
          <option value="all">Tous</option>
          <option value="income">Revenus</option>
          <option value="expense">Dépenses</option>
        </SelectField>
        <SelectField
          id="filter-category"
          label="Catégorie"
          value={filters.categoryId}
          onChange={(e) => setFilter('categoryId', e.target.value)}
        >
          <option value="all">Toutes</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
        <SelectField id="filter-month" label="Mois" value={filters.month} onChange={(e) => setFilter('month', e.target.value)}>
          <option value="all">Tous</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </SelectField>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => setFilters(defaultFilters)}
          className="mb-4 text-sm font-medium text-teal-800 hover:underline focus-visible:outline-2 dark:text-teal-400"
        >
          Réinitialiser les filtres
        </button>
      )}

      {visible.length === 0 ? (
        <EmptyState
          title="Aucun résultat"
          description="Aucune transaction ne correspond à cette recherche. Essayez de modifier vos filtres."
        />
      ) : (
        <>
          {/* Tableau (desktop) */}
          <div className="hidden overflow-x-auto rounded-lg border border-stone-200 bg-white md:block dark:border-stone-700 dark:bg-stone-800">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs tracking-wide text-stone-500 uppercase dark:border-stone-700 dark:text-stone-400">
                  <th scope="col" className="px-4 py-3">
                    <button type="button" onClick={() => toggleSort('date')} className="inline-flex items-center gap-1 uppercase hover:text-stone-800 dark:hover:text-stone-200">
                      Date {sortField === 'date' && (sortDirection === 'desc' ? '↓' : '↑')}
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3">Description</th>
                  <th scope="col" className="px-4 py-3">Catégorie</th>
                  <th scope="col" className="px-4 py-3">Type</th>
                  <th scope="col" className="px-4 py-3">
                    <button type="button" onClick={() => toggleSort('amount')} className="inline-flex items-center gap-1 uppercase hover:text-stone-800 dark:hover:text-stone-200">
                      Montant {sortField === 'amount' && (sortDirection === 'desc' ? '↓' : '↑')}
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-700/60">
                {visible.map((tx) => (
                  <tr key={tx.id} className="hover:bg-stone-50 dark:hover:bg-stone-700/30">
                    <td className="px-4 py-3 whitespace-nowrap text-stone-500 tabular-nums dark:text-stone-400">{formatDate(tx.date)}</td>
                    <td className="max-w-64 px-4 py-3 font-medium text-stone-900 dark:text-stone-100">
                      {tx.description}
                      {tx.note && <span className="block text-xs font-normal text-stone-400 dark:text-stone-500">{tx.note}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <CategoryBadge category={categoryById.get(tx.categoryId)} />
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-300">{tx.type === 'income' ? 'Revenu' : 'Dépense'}</td>
                    <td className="px-4 py-3">
                      <Amount value={tx.amount} currency={settings.currency} type={tx.type} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(tx)
                            setFormOpen(true)
                          }}
                          aria-label={`Modifier ${tx.description}`}
                          className="rounded-md p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-2 focus-visible:outline-teal-800 dark:hover:bg-stone-700 dark:hover:text-stone-200"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                            <path d="m14.5 5.5 4 4L8 20H4v-4L14.5 5.5Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(tx.id)}
                          aria-label={`Supprimer ${tx.description}`}
                          className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-teal-800 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                            <path d="M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cartes compactes (mobile) */}
          <ul className="space-y-2 md:hidden">
            {visible.map((tx) => (
              <li key={tx.id} className="rounded-lg border border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-stone-800">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-stone-900 dark:text-stone-100">{tx.description}</p>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      {formatDate(tx.date)} · {categoryById.get(tx.categoryId)?.name ?? '—'}
                    </p>
                  </div>
                  <Amount value={tx.amount} currency={settings.currency} type={tx.type} size="sm" />
                </div>
                <div className="mt-2 flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(tx)
                      setFormOpen(true)
                    }}
                    className="rounded-md border border-stone-300 px-2 py-1 text-stone-600 dark:border-stone-600 dark:text-stone-300"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(tx.id)}
                    className="rounded-md border border-stone-300 px-2 py-1 text-red-700 dark:border-stone-600 dark:text-red-400"
                  >
                    Supprimer
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <TransactionFormModal open={formOpen} onClose={() => setFormOpen(false)} initial={editing} />
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Supprimer la transaction"
        message={
          transactionToDelete
            ? `Supprimer « ${transactionToDelete.description} » (${formatAmount(transactionToDelete.amount, settings.currency)}) ? Cette action est définitive.`
            : ''
        }
        onConfirm={() => {
          if (pendingDelete) {
            deleteTransaction(pendingDelete)
            setPendingDelete(null)
          }
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}
