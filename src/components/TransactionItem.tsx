import type { Category, Transaction } from '../types'
import { Amount } from './Amount'
import { CategoryIcon } from './CategoryIcon'
import { formatDate } from '../utils/dates'

interface TransactionItemProps {
  transaction: Transaction
  category?: Category
  currency: string
  /** Affiche les boutons modifier / supprimer (utilisé côté mobile). */
  withActions?: boolean
  onEdit?: () => void
  onDelete?: () => void
}

/** Ligne de transaction pour les listes compactes (dashboard, mobile). */
export function TransactionItem({ transaction, category, currency, withActions, onEdit, onDelete }: TransactionItemProps) {
  return (
    <li className="flex items-center gap-3 py-3">
      {category && (
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: `${category.color}1f`, color: category.color }}
          aria-hidden="true"
        >
          <CategoryIcon icon={category.icon} color={category.color} size={16} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-stone-900 dark:text-stone-100">
          {transaction.description}
        </p>
        <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
          {formatDate(transaction.date)}
          {category ? ` · ${category.name}` : ''}
          {transaction.paymentMethod ? ` · ${transaction.paymentMethod}` : ''}
        </p>
      </div>
      {withActions && (
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Modifier ${transaction.description}`}
            className="rounded-md p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-2 focus-visible:outline-teal-800 dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="m14.5 5.5 4 4L8 20H4v-4L14.5 5.5Z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Supprimer ${transaction.description}`}
            className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-teal-800 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13" />
            </svg>
          </button>
        </div>
      )}
      <Amount value={transaction.amount} currency={currency} type={transaction.type} size="sm" className="shrink-0" />
    </li>
  )
}
