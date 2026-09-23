import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

/** Surface de base : fond clair bordé d'une ligne fine, sans ombre lourde. */
export function Card({ children, className = '' }: CardProps) {
  return (
    <section
      className={`rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-800 ${className}`}
    >
      {children}
    </section>
  )
}

interface CardHeaderProps {
  title: string
  subtitle?: string
  action?: ReactNode
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-stone-500 uppercase dark:text-stone-400">
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
