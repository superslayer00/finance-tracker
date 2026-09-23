import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md'

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-md border font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ' +
  'disabled:cursor-not-allowed disabled:opacity-50'

const variantClasses: Record<Variant, string> = {
  primary:
    'border-teal-800 bg-teal-800 text-stone-50 hover:bg-teal-900 dark:border-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600',
  secondary:
    'border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700',
  ghost:
    'border-transparent bg-transparent text-stone-600 hover:bg-stone-200/70 dark:text-stone-300 dark:hover:bg-stone-700/60',
  danger:
    'border-red-800 bg-red-800 text-stone-50 hover:bg-red-900 dark:border-red-700 dark:bg-red-700 dark:hover:bg-red-600',
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-2.5 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export function Button({ variant = 'primary', size = 'md', className = '', type, ...props }: ButtonProps) {
  return (
    <button
      type={type ?? 'button'}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  )
}

interface LinkButtonProps {
  to: string
  children: ReactNode
  variant?: Variant
  size?: Size
  className?: string
}

/** Bouton qui navigue vers une route interne (React Router). */
export function LinkButton({ to, children, variant = 'primary', size = 'md', className = '' }: LinkButtonProps) {
  return (
    <Link to={to} className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}>
      {children}
    </Link>
  )
}
