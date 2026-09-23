import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

/** Libellé + aide + erreur communs à tous les champs de formulaire. */
function FieldShell({
  label,
  error,
  optional,
  children,
  id,
}: {
  label: string
  error?: string
  optional?: boolean
  children: ReactNode
  id?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-stone-700 dark:text-stone-300">
        {label}
        {optional && <span className="ml-1 font-normal text-stone-400 dark:text-stone-500">(facultatif)</span>}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}

const controlClasses =
  'w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 ' +
  'placeholder:text-stone-400 focus:border-teal-700 focus:outline-2 focus:outline-offset-0 focus:outline-teal-700 ' +
  'dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-teal-500'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  optional?: boolean
  id: string
}

export function TextField({ label, error, optional, id, ...props }: TextFieldProps) {
  return (
    <FieldShell label={label} error={error} optional={optional} id={id}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        className={`${controlClasses}${error ? ' border-red-600 dark:border-red-500' : ''}`}
        {...props}
      />
    </FieldShell>
  )
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  optional?: boolean
  id: string
  children: ReactNode
}

export function SelectField({ label, error, optional, id, children, ...props }: SelectFieldProps) {
  return (
    <FieldShell label={label} error={error} optional={optional} id={id}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        className={`${controlClasses}${error ? ' border-red-600 dark:border-red-500' : ''}`}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  )
}

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  optional?: boolean
  id: string
}

export function TextareaField({ label, optional, id, ...props }: TextareaFieldProps) {
  return (
    <FieldShell label={label} error={undefined} optional={optional} id={id}>
      <textarea id={id} className={controlClasses} {...props} />
    </FieldShell>
  )
}
