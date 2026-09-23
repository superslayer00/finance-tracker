import { createContext, useCallback, useContext, useState } from 'react'
import type { ReactNode } from 'react'

/**
 * ToastContext : petits messages de confirmation après une action
 * (ex. « Transaction ajoutée »). Un seul toast à la fois suffit.
 */

interface ToastContextValue {
  showToast: (message: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)

  const showToast = useCallback((text: string) => {
    setMessage(text)
    setVisible(true)
    window.setTimeout(() => setVisible(false), 2600)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {message && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm text-stone-800 shadow-sm md:bottom-6 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 ${
            visible ? 'opacity-100' : 'opacity-0'
          } pointer-events-none transition-opacity duration-300`}
        >
          {message}
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast doit être utilisé dans <ToastProvider>')
  }
  return context
}
