import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

/** Message affiché quand une liste est vide, avec une action pour démarrer. */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-stone-300 px-6 py-12 text-center dark:border-stone-600">
      <p className="font-medium text-stone-800 dark:text-stone-100">{title}</p>
      <p className="max-w-sm text-sm text-stone-500 dark:text-stone-400">{description}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
