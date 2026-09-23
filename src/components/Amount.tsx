import type { TransactionType } from '../types'
import { formatAmount } from '../utils/format'

interface AmountProps {
  value: number
  currency: string
  type?: TransactionType
  /** Taille d'affichage pour les gros chiffres du dashboard. */
  size?: 'sm' | 'md' | 'lg'
  /** Par défaut, un revenu s'affiche en vert et une dépense en corail. */
  signed?: boolean
  className?: string
}

const sizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-2xl font-semibold tracking-tight tabular-nums',
}

export function Amount({ value, currency, type, size = 'md', signed = true, className = '' }: AmountProps) {
  const sign = signed && type === 'expense' ? '−' : signed && type === 'income' ? '+' : ''
  const color = !signed
    ? 'text-stone-900 dark:text-stone-100'
    : type === 'income'
      ? 'text-teal-800 dark:text-teal-400'
      : type === 'expense'
        ? 'text-orange-900 dark:text-orange-400'
        : 'text-stone-900 dark:text-stone-100'

  return (
    <span className={`font-medium tabular-nums ${sizeClasses[size]} ${color} ${className}`}>
      {sign}
      {formatAmount(value, currency as never)}
    </span>
  )
}
