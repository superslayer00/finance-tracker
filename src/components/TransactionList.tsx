import { dayLabel, formatEuro, monthLabel } from '../finance'
import type { Transaction } from '../types'

interface Props {
  items: Transaction[]
  month: string
  onDelete: (id: string) => void
}

export default function TransactionList({ items, month, onDelete }: Props) {
  if (items.length === 0) {
    return (
      <p className="mt-6 border-b border-line pb-6 text-sm text-muted">
        Aucune ligne en {monthLabel(month).toLowerCase()}. Ajoutez votre première transaction ci-dessus.
      </p>
    )
  }

  return (
    <ul className="mt-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[3.4rem_minmax(0,1fr)_auto_1.5rem] items-baseline gap-x-3 border-b border-line py-3"
        >
          <span className="text-xs text-muted tabular-nums">{dayLabel(item.date)}</span>
          <span className="min-w-0">
            <span className="block truncate text-[0.97rem]" title={item.label}>
              {item.label}
            </span>
            <span className="block text-xs text-muted">{item.category}</span>
          </span>
          <span
            className={`font-display text-base font-medium tabular-nums sm:text-[1.05rem] ${
              item.type === 'income' ? 'text-forest' : 'text-brick'
            }`}
          >
            {item.type === 'income' ? '+' : '−'} {formatEuro(item.amount)}
          </span>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Supprimer ${item.label}`}
            title="Supprimer"
            className="-mr-0.5 text-right text-lg leading-none text-muted transition-colors hover:text-brick"
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  )
}
